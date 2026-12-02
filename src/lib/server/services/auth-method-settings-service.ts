import "server-only";

import { createHash } from "node:crypto";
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
import { exactPlatformGrantShape, canAccessPlatformRole, type TrustedAccessGrant } from "../auth/authorization-policy";
import { isBoundAccountSessionActive } from "../auth/account-session-authority";
import { advancePlatformAuthorityFence } from "./seller-approval-fence";
import { consumeAdminStepUpProof, type StepUpBinding } from "../auth/admin-step-up-proof";

const objectIdPattern = /^[a-f0-9]{24}$/i;
const requestIdPattern = /^[A-Za-z0-9._:-]{1,128}$/;

const requestSchema = z.object({
  expectedRevision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
  methods: z.array(z.unknown()).length(AUTH_METHOD_IDS.length),
  changeReason: z.string().trim().min(8).max(500),
  requestId: z.string().trim().min(1).max(128).regex(requestIdPattern).optional(),
  stepUpProof: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  rollbackRevision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER).optional(),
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
  authSettingsTransition: { before: AuthMethodSettingsSnapshot; after: AuthMethodSettingsSnapshot };
  restoredFromRevision?: number;
};

export interface AuthMethodSettingsServiceRepository {
  connect(): Promise<void>;
  runTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T>;
  checkBoundSession?(userId: string, sessionId: string, epoch: unknown, session: ClientSession): Promise<boolean>;
  findActiveAdmin(userId: string, session: ClientSession): Promise<AdminContext | null>;
  ensureSettings(session: ClientSession): Promise<SettingsSnapshot>;
  compareAndSet(
    session: ClientSession,
    command: AuthMethodSettingsCommand,
  ): Promise<{ revision: number; methods: AuthMethodSettingsEntry[] } | null>;
  appendAudit(session: ClientSession, input: AuditInput): Promise<void>;
  readRecordedRevision?(revision: number, session: ClientSession): Promise<AuthMethodSettingsSnapshot | null>;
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

function orderedMethodDigest(methods: AuthMethodSettingsEntry[]): string {
  return JSON.stringify([...methods].sort((a, b) => a.position - b.position)
    .map(({ methodId, enabled, position }) => [methodId, enabled, position]));
}

/** Read a recorded revision; conflicting or malformed adjacent records fail closed. */
export async function readRecordedAuthMethodRevision(revision: number, session?: ClientSession): Promise<AuthMethodSettingsSnapshot | null> {
  if (!Number.isSafeInteger(revision) || revision < 1) return null;
  if (!session) {
    const { connectToDatabase } = await import("../db");
    await connectToDatabase();
  }
  const query = AuditEvent.find({
    action: { $in: ["auth.methods.updated", "auth.methods.bootstrapped"] },
    outcome: "success", targetType: "auth_method_settings", targetId: "primary",
    $or: [{ "authSettingsTransition.before.revision": revision }, { "authSettingsTransition.after.revision": revision }],
  }).select({ _id: 0, authSettingsTransition: 1 }).limit(3);
  if (session) query.session(session);
  const records = await query.lean();
  if (records.length === 0 || records.length > 2) return null;
  let found: AuthMethodSettingsSnapshot | null = null;
  const transitionSchema = z.object({ before: settingsSnapshotSchema, after: settingsSnapshotSchema }).strict();
  for (const record of records) {
    const parsed = transitionSchema.safeParse(record.authSettingsTransition);
    if (!parsed.success || parsed.data.after.revision !== parsed.data.before.revision + 1) return null;
    const candidate = parsed.data.before.revision === revision ? parsed.data.before
      : parsed.data.after.revision === revision ? parsed.data.after : null;
    if (!candidate || (found && orderedMethodDigest(found.methods) !== orderedMethodDigest(candidate.methods))) return null;
    found = candidate;
  }
  return found;
}

/** Validate the exact recorded settings; no old readiness decision is restored. */
export function matchesRecordedAuthMethodRevision(command: AuthMethodSettingsCommand, recorded: unknown): boolean {
  const parsed = settingsSnapshotSchema.safeParse(recorded);
  return command.rollbackRevision !== undefined && parsed.success &&
    parsed.data.revision === command.rollbackRevision &&
    orderedMethodDigest(parsed.data.methods) === orderedMethodDigest(command.update.$set.methods);
}

/** Digest the validated command, not the raw request or its property order. */
export function digestAuthMethodSettingsCommand(command: AuthMethodSettingsCommand): string {
  const { methods, updatedBy, changeReason } = command.update.$set;
  return createHash("sha256").update(JSON.stringify([
    "auth.methods.update.v1", command.expectedRevision, updatedBy, changeReason,
    [...methods].sort((a, b) => a.position - b.position)
      .map(({ methodId, enabled, position }) => [methodId, enabled, position]),
    ...(command.rollbackRevision !== undefined ? ["rollback", command.rollbackRevision] : []),
  ])).digest("hex");
}

class SettingsTransactionDenied extends Error {
  constructor(readonly code: "forbidden" | "conflict" | "invalid") { super(code); }
}

type SessionBinding = { userId: unknown; sessionId: unknown; epoch?: unknown };

export async function updateAuthMethodSettings(
  input: unknown,
  dependencies: {
    resolveSession?: () => Promise<SessionBinding>;
    repository?: AuthMethodSettingsServiceRepository;
    getReadiness?: () => AuthMethodReadiness[];
    consumeStepUp?: (binding: StepUpBinding, session: ClientSession) => Promise<boolean>;
  } = {},
): Promise<AuthMethodSettingsUpdateResult> {
  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };

  let binding: SessionBinding;
  try {
    binding = await (dependencies.resolveSession ?? resolveAuthSessionBinding)();
  } catch {
    return { ok: false, code: "unauthenticated" };
  }

  const { userId: sessionUserId, sessionId } = binding;
  if (typeof sessionUserId !== "string" || !objectIdPattern.test(sessionUserId.trim())) {
    return { ok: false, code: "unauthenticated" };
  }
  const actorId = sessionUserId.trim().toLowerCase();
  const proof = parsed.data.stepUpProof;
  if (!proof || typeof sessionId !== "string" || !/^[a-f0-9]{64}$/.test(sessionId)) {
    return { ok: false, code: "forbidden" };
  }
  const repository = dependencies.repository ?? createAuthMethodSettingsServiceRepository();
  const readiness = dependencies.getReadiness?.() ?? getAuthMethodReadiness();

  try {
    await repository.connect();
    return await repository.runTransaction(async (session) => {
      if (repository.checkBoundSession && !await repository.checkBoundSession(actorId, sessionId, binding.epoch, session)) {
        throw new SettingsTransactionDenied("forbidden");
      }
      const admin = await repository.findActiveAdmin(actorId, session);
      if (!admin || !canAccessPlatformRole({
        accountStatus: admin.accountStatus, userId: actorId,
        requiredRole: "admin", grants: admin.grants,
      })) {
        throw new SettingsTransactionDenied("forbidden");
      }

      const current = await repository.ensureSettings(session);
      if (
        !Number.isInteger(current.revision) ||
        current.revision < 1 ||
        current.revision !== parsed.data.expectedRevision
      ) {
        throw new SettingsTransactionDenied("conflict");
      }

      const before = settingsSnapshotSchema.safeParse(current);
      if (!before.success) throw new Error("Invalid prior settings snapshot");

      const command = buildAuthMethodSettingsCommand({
        accountStatus: admin.accountStatus,
        adminUserId: actorId,
        grants: admin.grants,
        currentRevision: current.revision,
        expectedRevision: parsed.data.expectedRevision,
        methods: parsed.data.methods,
        readiness,
        changeReason: parsed.data.changeReason,
        rollbackRevision: parsed.data.rollbackRevision,
      });
      if (!command) throw new SettingsTransactionDenied("invalid");
      if (command.rollbackRevision !== undefined) {
        const recorded = await repository.readRecordedRevision?.(command.rollbackRevision, session);
        if (!matchesRecordedAuthMethodRevision(command, recorded)) throw new SettingsTransactionDenied("invalid");
      }

      const consumed = await (dependencies.consumeStepUp ?? consumeAdminStepUpProof)({
        proof, actorId, sessionId, action: "auth.methods.update",
        commandDigest: digestAuthMethodSettingsCommand(command),
      }, session);
      if (consumed !== true) throw new SettingsTransactionDenied("forbidden");

      const updated = await repository.compareAndSet(session, command);
      if (!updated) throw new SettingsTransactionDenied("conflict");
      const after = settingsSnapshotSchema.safeParse(updated);
      if (!after.success || after.data.revision !== command.update.$set.revision ||
          JSON.stringify([...after.data.methods].sort((a, b) => a.position - b.position)) !== JSON.stringify(command.update.$set.methods)) {
        throw new Error("Invalid persisted settings version");
      }

      await repository.appendAudit(session, {
        actorUserId: actorId,
        reason: parsed.data.changeReason,
        requestId: parsed.data.requestId ?? null,
        authSettingsTransition: { before: before.data, after: after.data },
        ...(command.rollbackRevision !== undefined ? { restoredFromRevision: command.rollbackRevision } : {}),
      });

      return { ok: true, revision: updated.revision, methods: updated.methods };
    });
  } catch (error) {
    if (error instanceof SettingsTransactionDenied) return { ok: false, code: error.code };
    // A transaction failure (including audit failure) aborts the settings write.
    return { ok: false, code: "unavailable" };
  }
}

async function resolveAuthSessionBinding(): Promise<SessionBinding> {
  const { auth } = await import("../../../auth");
  const session = await auth();
  return {
    userId: (session?.user as { id?: unknown } | undefined)?.id,
    sessionId: (session as { manticoreSessionId?: unknown } | null)?.manticoreSessionId,
    epoch: (session as { manticoreSessionEpoch?: unknown } | null)?.manticoreSessionEpoch,
  };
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

    async checkBoundSession(userId, sessionId, epoch, session) {
      await advancePlatformAuthorityFence(session);
      return isBoundAccountSessionActive(userId, sessionId, epoch, session);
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
        ...exactPlatformGrantShape,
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

    readRecordedRevision: readRecordedAuthMethodRevision,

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
        authSettingsTransition: input.authSettingsTransition,
        ...(input.restoredFromRevision !== undefined ? { restoredFromRevision: input.restoredFromRevision } : {}),
        changedFields: ["methods", "revision", "updatedBy", "changeReason"],
      }], { session });
    },
  };
}
