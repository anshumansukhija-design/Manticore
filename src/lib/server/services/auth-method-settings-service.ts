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

export async function updateAuthMethodSettings(
  input: unknown,
  dependencies: {
    resolveSessionUserId?: () => Promise<unknown>;
    repository?: AuthMethodSettingsServiceRepository;
    getReadiness?: () => AuthMethodReadiness[];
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
