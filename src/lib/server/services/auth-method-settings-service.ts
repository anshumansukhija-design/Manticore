import "server-only";

import mongoose, { Types, type ClientSession } from "mongoose";
import { z } from "zod";
import {
  AUTH_METHOD_IDS,
  AuthMethodSettings,
  type AuthMethodId,
} from "../models/auth-method-settings";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";
import { UserAccount } from "../models/user-account";
import {
  buildAuthMethodSettingsCommand,
  type AuthMethodSettingsCommand,
  type AuthMethodSettingsEntry,
} from "../auth/auth-method-settings-command";
import { getAuthMethodReadiness } from "../auth/auth-method-readiness";
import type { AuthMethodReadiness } from "../auth/auth-method-readiness";
import type { TrustedAccessGrant } from "../auth/authorization-policy";

const objectIdPattern = /^[a-f0-9]{24}$/i;
const requestIdPattern = /^[A-Za-z0-9._:-]{1,128}$/;

const requestSchema = z.object({
  expectedRevision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
  methods: z.array(z.unknown()).length(AUTH_METHOD_IDS.length),
  changeReason: z.string().trim().min(8).max(500),
  requestId: z.string().trim().min(1).max(128).regex(requestIdPattern).optional(),
}).strict();

export type AuthMethodSettingsUpdateResult =
  | { ok: true; revision: number; methods: AuthMethodSettingsEntry[] }
  | { ok: false; code: "unauthenticated" | "forbidden" | "invalid" | "conflict" | "unavailable" };

type AdminContext = {
  accountStatus: string;
  grants: TrustedAccessGrant[];
};

type SettingsSnapshot = {
  revision: number;
  methods: unknown;
};

type AuditInput = {
  actorUserId: string;
  reason: string;
  requestId: string | null;
};

export interface AuthMethodSettingsServiceRepository {
  connect(): Promise<void>;
  runTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T>;
  findActiveAdmin(userId: string, session: ClientSession): Promise<AdminContext | null>;
  ensureSettings(session: ClientSession): Promise<SettingsSnapshot>;
  compareAndSet(
    session: ClientSession,
    command: AuthMethodSettingsCommand,
  ): Promise<{ revision: number; methods: AuthMethodSettingsEntry[] } | null>;
  appendAudit(session: ClientSession, input: AuditInput): Promise<void>;
}

const settingsEntrySchema = z.object({
  methodId: z.enum(AUTH_METHOD_IDS),
  enabled: z.boolean(),
  position: z.number().int().min(0).max(100),
}).strict();

const settingsSnapshotSchema = z.object({
  revision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
  methods: z.array(settingsEntrySchema).length(AUTH_METHOD_IDS.length),
}).strict().superRefine((snapshot, context) => {
  const ids = snapshot.methods.map((entry) => entry.methodId);
  const positions = snapshot.methods.map((entry) => entry.position);
  if (new Set(ids).size !== AUTH_METHOD_IDS.length) {
    context.addIssue({ code: "custom", message: "Invalid auth method catalogue" });
  }
  if (new Set(positions).size !== AUTH_METHOD_IDS.length) {
    context.addIssue({ code: "custom", message: "Invalid auth method positions" });
  }
  if (!AUTH_METHOD_IDS.every((id) => ids.includes(id))) {
    context.addIssue({ code: "custom", message: "Incomplete auth method catalogue" });
  }
});

export type AuthMethodSettingsSnapshot = {
  revision: number;
  methods: AuthMethodSettingsEntry[];
};

export type AuthMethodSettingsSnapshotResult =
  | { ok: true; snapshot: AuthMethodSettingsSnapshot }
  | { ok: false; code: "unavailable" };

export interface AuthMethodSettingsSnapshotRepository {
  connect(): Promise<void>;
  findSettings(): Promise<unknown | null>;
}

/**
 * Read settings without creating or mutating the singleton.
 * Missing settings return the model's safe, all-disabled revision-1 defaults.
 */
export async function getAuthMethodSettingsSnapshot(
  dependencies: {
    repository?: AuthMethodSettingsSnapshotRepository;
  } = {},
): Promise<AuthMethodSettingsSnapshotResult> {
  const repository = dependencies.repository ?? createAuthMethodSettingsSnapshotRepository();
  try {
    await repository.connect();
    const stored = await repository.findSettings();
    const candidate = stored === null
      ? {
          revision: 1,
          methods: AUTH_METHOD_IDS.map((methodId, position) => ({
            methodId,
            enabled: false,
            position,
          })),
        }
      : stored;
    const parsed = settingsSnapshotSchema.safeParse(candidate);
    if (!parsed.success) return { ok: false, code: "unavailable" };
    return {
      ok: true,
      snapshot: {
        revision: parsed.data.revision,
        methods: parsed.data.methods.map((entry) => ({ ...entry })),
      },
    };
  } catch {
    return { ok: false, code: "unavailable" };
  }
}

function createAuthMethodSettingsSnapshotRepository(): AuthMethodSettingsSnapshotRepository {
  return {
    async connect() {
      const { connectToDatabase } = await import("../db");
      await connectToDatabase();
    },
    async findSettings() {
      const settings = await AuthMethodSettings.findOne({ key: "primary" })
        .select({ _id: 0, revision: 1, methods: 1 })
        .lean();
      return settings ?? null;
    },
  };
}

export async function updateAuthMethodSettings(
  input: unknown,
  dependencies: {
    resolveSessionUserId?: () => Promise<unknown>;
    repository?: AuthMethodSettingsServiceRepository;
    getReadiness?: () => AuthMethodReadiness[];
    // Internal test seam only; no production proof issuer exists yet.
    verifyStepUp?: (actorId: string, session: ClientSession) => Promise<boolean>;
  } = {},
): Promise<AuthMethodSettingsUpdateResult> {
  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };

  let sessionUserId: unknown;
  try {
    sessionUserId = dependencies.resolveSessionUserId
      ? await dependencies.resolveSessionUserId()
      : await resolveAuthSessionUserId();
  } catch {
    return { ok: false, code: "unauthenticated" };
  }

  if (typeof sessionUserId !== "string" || !objectIdPattern.test(sessionUserId.trim())) {
    return { ok: false, code: "unauthenticated" };
  }
  const actorId = sessionUserId.trim().toLowerCase();
  const repository = dependencies.repository ?? createAuthMethodSettingsServiceRepository();
  const readiness = dependencies.getReadiness?.() ?? getAuthMethodReadiness();

  try {
    await repository.connect();
    return await repository.runTransaction(async (session) => {
      const admin = await repository.findActiveAdmin(actorId, session);
      if (!admin || admin.accountStatus !== "active") {
        return { ok: false, code: "forbidden" };
      }

      // Deny before any settings write until trusted step-up is implemented.
      if (!dependencies.verifyStepUp ||
          await dependencies.verifyStepUp(actorId, session) !== true) {
        return { ok: false, code: "forbidden" };
      }

      const current = await repository.ensureSettings(session);
      if (
        !Number.isInteger(current.revision) ||
        current.revision < 1 ||
        current.revision !== parsed.data.expectedRevision
      ) {
        return { ok: false, code: "conflict" };
      }

      const command = buildAuthMethodSettingsCommand({
        accountStatus: admin.accountStatus,
        adminUserId: actorId,
        grants: admin.grants,
        currentRevision: current.revision,
        expectedRevision: parsed.data.expectedRevision,
        methods: parsed.data.methods,
        readiness,
        changeReason: parsed.data.changeReason,
      });
      if (!command) return { ok: false, code: "invalid" };

      const updated = await repository.compareAndSet(session, command);
      if (!updated) return { ok: false, code: "conflict" };

      await repository.appendAudit(session, {
        actorUserId: actorId,
        reason: parsed.data.changeReason,
        requestId: parsed.data.requestId ?? null,
      });

      return { ok: true, revision: updated.revision, methods: updated.methods };
    });
  } catch {
    // A transaction failure (including audit failure) aborts the settings write.
    return { ok: false, code: "unavailable" };
  }
}

async function resolveAuthSessionUserId(): Promise<unknown> {
  const { auth } = await import("../../../auth");
  const session = await auth();
  return (session?.user as { id?: unknown } | undefined)?.id;
}

export function createAuthMethodSettingsServiceRepository(): AuthMethodSettingsServiceRepository {
  return {
    async connect() {
      const { connectToDatabase } = await import("../db");
      await connectToDatabase();
    },

    async runTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T> {
      const session = await mongoose.startSession();
      try {
        let result: T | undefined;
        await session.withTransaction(async () => {
          result = await work(session);
        });
        if (result === undefined) throw new Error("Transaction returned no result");
        return result;
      } finally {
        await session.endSession();
      }
    },

    async findActiveAdmin(userId, session) {
      const account = await UserAccount.findById(userId)
        .select({ status: 1 })
        .session(session)
        .lean();
      if (!account || account.status !== "active") return null;

      const grantDocs = await AccessGrant.find({
        userId,
        role: "admin",
        status: "active",
        scopeId: null,
      })
        .select({ userId: 1, role: 1, status: 1, scopeId: 1 })
        .session(session)
        .lean();

      const grants: TrustedAccessGrant[] = grantDocs.map((grant) => ({
        userId: grant.userId.toString(),
        role: "admin",
        status: "active",
        scopeId: null,
      }));

      return { accountStatus: account.status, grants };
    },

    async ensureSettings(session) {
      const settings = await AuthMethodSettings.findOneAndUpdate(
        { key: "primary" },
        { $setOnInsert: { key: "primary" } },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
          runValidators: true,
          session,
        },
      ).lean();
      if (!settings || !Number.isInteger(settings.revision)) {
        throw new Error("Auth method settings singleton is invalid");
      }
      return { revision: settings.revision, methods: settings.methods };
    },

    async compareAndSet(session, command) {
      const settings = await AuthMethodSettings.findOneAndUpdate(
        { key: "primary", revision: command.expectedRevision },
        command.update,
        { new: true, runValidators: true, session },
      ).lean();
      if (!settings || !Array.isArray(settings.methods)) return null;
      const methodEntries = settings.methods as Array<{
        methodId: string;
        enabled: boolean;
        position: number;
      }>;
      return {
        revision: settings.revision,
        methods: methodEntries.map((entry) => ({
          methodId: entry.methodId as AuthMethodId,
          enabled: entry.enabled,
          position: entry.position,
        })),
      };
    },

    async appendAudit(session, input) {
      await AuditEvent.create([{
        actorType: "user",
        actorUserId: new Types.ObjectId(input.actorUserId),
        action: "auth.methods.updated",
        targetType: "auth_method_settings",
        targetId: "primary",
        outcome: "success",
        reason: input.reason,
        requestId: input.requestId,
        changedFields: ["methods", "revision", "updatedBy", "changeReason"],
      }], { session });
    },
  };
}
