import "server-only";

import mongoose, { Types, type ClientSession } from "mongoose";
import { z } from "zod";
import { AUTH_METHOD_IDS, AuthMethodSettings, type AuthMethodId } from "../models/auth-method-settings";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";
import { AuthIdentity } from "../models/auth-identity";
import { UserAccount } from "../models/user-account";
import { getAuthMethodReadiness, type AuthMethodReadiness } from "../auth/auth-method-readiness";
import { authorizedBootstrapSubject } from "../auth/first-admin-bootstrap-authorization";

const requestSchema = z.object({
  provider: z.enum(["google", "apple"]),
}).strict();

type BootstrapResult =
  | { ok: true; userId: string; provider: "google" | "apple"; settingsRevision: number }
  | { ok: false; code: "invalid" | "owner_not_ready" | "admin_exists" | "settings_conflict" | "unavailable" };

type OwnerAccount = {
  id: string;
  status: string;
  emailVerified: Date | null;
};

type SettingsSnapshot = {
  revision: number;
  methods: unknown;
};

type AuditInput = {
  actorUserId: string;
  provider: "google" | "apple";
};

export interface FirstAdminBootstrapRepository {
  connect(): Promise<void>;
  runTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T>;
  hasActivePlatformAdmin(session: ClientSession): Promise<boolean>;
  hasPriorBootstrapAudit(session: ClientSession): Promise<boolean>;
  findVerifiedOwner(email: string, session: ClientSession): Promise<OwnerAccount | null>;
  hasProviderIdentity(userId: string, provider: "google" | "apple", subject: string, session: ClientSession): Promise<boolean>;
  ensureSettings(session: ClientSession): Promise<SettingsSnapshot>;
  enableOnlyMethod(
    session: ClientSession,
    input: { expectedRevision: number; userId: string; provider: "google" | "apple" },
  ): Promise<number | null>;
  createAdminGrant(session: ClientSession, userId: string): Promise<void>;
  appendAudit(session: ClientSession, input: AuditInput): Promise<void>;
}

const objectIdPattern = /^[a-f0-9]{24}$/i;

function validSettingsMethods(value: unknown): value is Array<{
  methodId: AuthMethodId;
  enabled: boolean;
  position: number;
}> {
  if (!Array.isArray(value) || value.length !== AUTH_METHOD_IDS.length) return false;
  const seen = new Set<string>();
  const positions = new Set<number>();
  for (const item of value) {
    if (
      item === null ||
      typeof item !== "object" ||
      Array.isArray(item) ||
      Object.keys(item).length !== 3 ||
      !AUTH_METHOD_IDS.includes((item as { methodId?: AuthMethodId }).methodId as AuthMethodId) ||
      typeof (item as { enabled?: unknown }).enabled !== "boolean" ||
      !Number.isInteger((item as { position?: unknown }).position) ||
      (item as { position: number }).position < 0 ||
      (item as { position: number }).position > 100
    ) return false;
    const entry = item as { methodId: AuthMethodId; enabled: boolean; position: number };
    if (seen.has(entry.methodId) || positions.has(entry.position)) return false;
    seen.add(entry.methodId);
    positions.add(entry.position);
  }
  return AUTH_METHOD_IDS.every((methodId) => seen.has(methodId));
}

export async function bootstrapFirstAdmin(
  input: unknown,
  dependencies: {
    repository?: FirstAdminBootstrapRepository;
    configuredOwnerEmail?: string | null;
    environment?: Record<string, string | undefined>;
    getReadiness?: () => AuthMethodReadiness[];
  } = {},
): Promise<BootstrapResult> {
  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };

  const configuredEmail = (dependencies.configuredOwnerEmail ?? process.env.MANTICORE_BOOTSTRAP_ADMIN_EMAIL)
    ?.trim().toLowerCase();
  if (
    !configuredEmail ||
    configuredEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configuredEmail)
  ) return { ok: false, code: "owner_not_ready" };

  const environment = dependencies.environment ?? process.env;
  const subject = authorizedBootstrapSubject(environment, parsed.data.provider);
  if (!subject) return { ok: false, code: "owner_not_ready" };
  const authorized = () => authorizedBootstrapSubject(environment, parsed.data.provider) === subject;
  const readiness = dependencies.getReadiness?.() ?? getAuthMethodReadiness(environment);
  const selectedReadiness = readiness.filter((item) => item.methodId === parsed.data.provider);
  if (
    selectedReadiness.length !== 1 ||
    selectedReadiness[0]?.canEnable !== true ||
    selectedReadiness[0]?.credentialsPresent !== true ||
    selectedReadiness[0]?.integrationAvailable !== true ||
    selectedReadiness[0]?.missingEnvironment.length !== 0
  ) return { ok: false, code: "owner_not_ready" };

  const repository = dependencies.repository ?? createFirstAdminBootstrapRepository();
  try {
    await repository.connect();
    return await repository.runTransaction(async (session) => {
      if (!authorized()) return { ok: false, code: "owner_not_ready" };
      if (await repository.hasActivePlatformAdmin(session) ||
          await repository.hasPriorBootstrapAudit(session)) {
        return { ok: false, code: "admin_exists" };
      }

      const owner = await repository.findVerifiedOwner(configuredEmail, session);
      if (
        !owner ||
        owner.status !== "active" ||
        !(owner.emailVerified instanceof Date) ||
        !objectIdPattern.test(owner.id)
      ) return { ok: false, code: "owner_not_ready" };

      if (!(await repository.hasProviderIdentity(owner.id, parsed.data.provider, subject, session))) {
        return { ok: false, code: "owner_not_ready" };
      }

      const settings = await repository.ensureSettings(session);
      if (
        !Number.isInteger(settings.revision) ||
        settings.revision < 1 ||
        settings.revision >= Number.MAX_SAFE_INTEGER ||
        !validSettingsMethods(settings.methods) ||
        settings.methods.some((method) => method.enabled)
      ) return { ok: false, code: "owner_not_ready" };

      const nextRevision = await repository.enableOnlyMethod(session, {
        expectedRevision: settings.revision,
        userId: owner.id,
        provider: parsed.data.provider,
      });
      if (nextRevision === null) return { ok: false, code: "settings_conflict" };

      if (!authorized()) throw new Error("Bootstrap authorization expired");
      await repository.createAdminGrant(session, owner.id);
      await repository.appendAudit(session, {
        actorUserId: owner.id,
        provider: parsed.data.provider,
      });

      return {
        ok: true,
        userId: owner.id.toLowerCase(),
        provider: parsed.data.provider,
        settingsRevision: nextRevision,
      };
    });
  } catch {
    return { ok: false, code: "unavailable" };
  }
}

export function createFirstAdminBootstrapRepository(): FirstAdminBootstrapRepository {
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
        if (result === undefined) throw new Error("Bootstrap transaction returned no result");
        return result;
      } finally {
        await session.endSession();
      }
    },

    async hasActivePlatformAdmin(session) {
      const activeGrants = await AccessGrant.find({
        role: "admin",
        status: "active",
        scopeId: null,
      }).select({ userId: 1 }).session(session).lean();
      if (activeGrants.length === 0) return false;
      return (await UserAccount.exists({
        _id: { $in: activeGrants.map((grant) => grant.userId) },
        status: "active",
      }).session(session)) !== null;
    },

    async hasPriorBootstrapAudit(session) {
      return (await AuditEvent.exists({ action: "auth.first_admin.bootstrapped" }).session(session)) !== null;
    },

    async findVerifiedOwner(email, session) {
      const account = await UserAccount.findOne({
        email,
        status: "active",
        emailVerified: { $type: "date" },
      }).select({ emailVerified: 1, status: 1 }).session(session).lean();
      return account
        ? { id: account._id.toString(), status: account.status, emailVerified: account.emailVerified }
        : null;
    },

    async hasProviderIdentity(userId, provider, subject, session) {
      return (await AuthIdentity.exists({ userId, provider, providerAccountId: subject }).session(session)) !== null;
    },

    async ensureSettings(session) {
      const settings = await AuthMethodSettings.findOneAndUpdate(
        { key: "primary" },
        { $setOnInsert: { key: "primary" } },
        { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true, session },
      ).lean();
      if (!settings || !Number.isInteger(settings.revision)) {
        throw new Error("Auth method settings singleton is invalid");
      }
      return { revision: settings.revision, methods: settings.methods };
    },

    async enableOnlyMethod(session, input) {
      const current = await AuthMethodSettings.findOne({ key: "primary", revision: input.expectedRevision })
        .session(session).lean();
      if (!current || !validSettingsMethods(current.methods)) return null;
      const methods = current.methods.map((entry: { methodId: AuthMethodId; enabled: boolean; position: number }) => ({
        methodId: entry.methodId,
        enabled: entry.methodId === input.provider,
        position: entry.position,
      }));
      const updated = await AuthMethodSettings.findOneAndUpdate(
        { key: "primary", revision: input.expectedRevision },
        {
          $set: {
            methods,
            revision: input.expectedRevision + 1,
            updatedBy: null,
            changeReason: "One-time first platform administrator bootstrap",
          },
        },
        { new: true, runValidators: true, session },
      ).lean();
      if (!updated) return null;
      if (updated.revision !== current.revision + 1 ||
          !validSettingsMethods(updated.methods) ||
          JSON.stringify([...updated.methods].sort((a, b) => a.position - b.position)) !==
            JSON.stringify([...methods].sort((a, b) => a.position - b.position))) {
        throw new Error("Invalid bootstrap settings version");
      }
      await AuditEvent.create([{
        actorType: "system",
        actorUserId: null,
        action: "auth.methods.bootstrapped",
        targetType: "auth_method_settings",
        targetId: "primary",
        scopeType: "bootstrap_owner",
        scopeId: input.userId,
        outcome: "success",
        reason: "One-time controlled first administrator settings bootstrap",
        requestId: null,
        changedFields: ["methods", "revision", "updatedBy", "changeReason"],
        authSettingsTransition: {
          before: { revision: current.revision, methods: current.methods },
          after: { revision: updated.revision, methods: updated.methods },
        },
      }], { session });
      return updated.revision;
    },

    async createAdminGrant(session, userId) {
      await AccessGrant.create([{
        userId: new Types.ObjectId(userId),
        role: "admin",
        scopeId: null,
        grantOrigin: "first-admin-bootstrap",
        grantedBy: null,
      }], { session });
    },

    async appendAudit(session, input) {
      await AuditEvent.create([{
        actorType: "system",
        actorUserId: null,
        action: "auth.first_admin.bootstrapped",
        targetType: "access_grant",
        targetId: input.actorUserId,
        scopeType: "provider",
        scopeId: input.provider,
        outcome: "success",
        reason: "One-time owner-configured first platform administrator bootstrap",
        requestId: null,
        changedFields: ["role", "scopeId", "status", "grantOrigin", "grantedBy", "auth_method_settings.methods", "auth_method_settings.revision"],
      }], { session });
    },
  };
}
