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

const inputSchema = z.object({
  provider: z.enum(["google", "apple"]),
  providerAccountId: z.string().min(1).max(255).refine((value) => value === value.trim()),
  providerEmail: z.string().min(3).max(254),
  providerEmailVerified: z.boolean(),
}).strict();

type Provider = "google" | "apple";
type Result =
  | { ok: true; userId: string; provider: Provider; settingsRevision: number }
  | { ok: false; code: "invalid" | "not_ready" | "email_mismatch" | "unverified" | "admin_exists" | "unavailable" };

type Account = { id: string; email: string; status: string; emailVerified: Date | null };
type Denial = Extract<Result, { ok: false }>;

class BootstrapAbort extends Error {
  constructor(readonly result: Denial) { super(result.code); }
}

export interface FirstAdminOAuthTransactionRepository {
  connect(): Promise<void>;
  runTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T>;
  hasActivePlatformAdmin(session: ClientSession): Promise<boolean>;
  hasPriorBootstrapAudit(session: ClientSession): Promise<boolean>;
  findIdentity(provider: Provider, subject: string, session: ClientSession): Promise<{ userId: string } | null>;
  findAccount(userId: string, session: ClientSession): Promise<Account | null>;
  findAccountByEmail(email: string, session: ClientSession): Promise<Account | null>;
  createAccount(email: string, verifiedAt: Date, session: ClientSession): Promise<{ id: string }>;
  createIdentity(provider: Provider, subject: string, userId: string, session: ClientSession): Promise<void>;
  enableProviderWithSerializationGuard(provider: Provider, userId: string, session: ClientSession): Promise<number | null>;
  createAdminGrant(userId: string, session: ClientSession): Promise<void>;
  appendAudit(userId: string, provider: Provider, session: ClientSession): Promise<void>;
}

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function validSettings(value: unknown): value is Array<{ methodId: AuthMethodId; enabled: boolean; position: number }> {
  if (!Array.isArray(value) || value.length !== AUTH_METHOD_IDS.length) return false;
  const ids = new Set<string>();
  const positions = new Set<number>();
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item) || Object.keys(item).length !== 3) return false;
    const entry = item as { methodId?: unknown; enabled?: unknown; position?: unknown };
    if (typeof entry.methodId !== "string" || !AUTH_METHOD_IDS.includes(entry.methodId as AuthMethodId) ||
        typeof entry.enabled !== "boolean" || !Number.isInteger(entry.position) ||
        (entry.position as number) < 0 || (entry.position as number) > 100) return false;
    if (ids.has(entry.methodId) || positions.has(entry.position as number)) return false;
    ids.add(entry.methodId);
    positions.add(entry.position as number);
  }
  return AUTH_METHOD_IDS.every((id) => ids.has(id));
}

/**
 * First-owner OAuth callback transaction. It is only called after the trusted
 * provider callback supplies a verified email; all privilege checks are repeated
 * against canonical MongoDB records inside the transaction.
 */
export async function bootstrapFirstAdminOAuth(
  input: unknown,
  dependencies: {
    repository?: FirstAdminOAuthTransactionRepository;
    configuredOwnerEmail?: string | null;
    environment?: Record<string, string | undefined>;
    getReadiness?: () => AuthMethodReadiness[];
  } = {},
): Promise<Result> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };

  const configured = (dependencies.configuredOwnerEmail ?? process.env.MANTICORE_BOOTSTRAP_ADMIN_EMAIL);
  if (!configured || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(configured)) ||
      normalizeEmail(configured).length > 254) return { ok: false, code: "not_ready" };
  const ownerEmail = normalizeEmail(configured);
  const providerEmail = normalizeEmail(parsed.data.providerEmail);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(providerEmail)) return { ok: false, code: "not_ready" };
  if (providerEmail !== ownerEmail) return { ok: false, code: "email_mismatch" };
  if (parsed.data.providerEmailVerified !== true) return { ok: false, code: "unverified" };

  const env = dependencies.environment ?? process.env;
  const authorized = () => authorizedBootstrapSubject(env, parsed.data.provider) === parsed.data.providerAccountId;
  if (!authorized()) return { ok: false, code: "not_ready" };
  const readiness = (dependencies.getReadiness ?? (() => getAuthMethodReadiness(env)))()
    .filter((item) => item.methodId === parsed.data.provider);
  if (readiness.length !== 1 || readiness[0]?.canEnable !== true ||
      readiness[0]?.credentialsPresent !== true || readiness[0]?.integrationAvailable !== true ||
      readiness[0]?.missingEnvironment.length !== 0) return { ok: false, code: "not_ready" };

  const repository = dependencies.repository ?? createFirstAdminOAuthTransactionRepository();
  try {
    await repository.connect();
    return await repository.runTransaction(async (session) => {
      if (!authorized()) return { ok: false, code: "not_ready" };
      if (await repository.hasActivePlatformAdmin(session) ||
          await repository.hasPriorBootstrapAudit(session)) return { ok: false, code: "admin_exists" };

      const existingIdentity = await repository.findIdentity(parsed.data.provider, parsed.data.providerAccountId, session);
      let account: Account | null = null;
      if (existingIdentity) {
        account = await repository.findAccount(existingIdentity.userId, session);
        // A dangling provider identity must not be repaired by silently
        // creating a different canonical account during privilege bootstrap.
        if (!account) return { ok: false, code: "not_ready" };
      } else {
        account = await repository.findAccountByEmail(ownerEmail, session);
      }

      if (account && (account.status !== "active" || normalizeEmail(account.email) !== ownerEmail)) {
        return { ok: false, code: "not_ready" };
      }
      if (account && (!(account.emailVerified instanceof Date) || Number.isNaN(account.emailVerified.getTime()))) {
        return { ok: false, code: "unverified" };
      }

      const accountId = account?.id ?? (await repository.createAccount(ownerEmail, new Date(), session)).id;
      if (existingIdentity && existingIdentity.userId !== accountId) return { ok: false, code: "email_mismatch" };
      if (!existingIdentity) {
        await repository.createIdentity(parsed.data.provider, parsed.data.providerAccountId, accountId, session);
      }

      const settingsRevision = await repository.enableProviderWithSerializationGuard(
        parsed.data.provider,
        accountId,
        session,
      );
      if (settingsRevision === null) throw new BootstrapAbort({ ok: false, code: "not_ready" });

      if (!authorized()) throw new BootstrapAbort({ ok: false, code: "not_ready" });
      await repository.createAdminGrant(accountId, session);
      await repository.appendAudit(accountId, parsed.data.provider, session);
      return {
        ok: true,
        userId: accountId.toLowerCase(),
        provider: parsed.data.provider,
        settingsRevision,
      };
    });
  } catch (error) {
    if (error instanceof BootstrapAbort) return error.result;
    return { ok: false, code: "unavailable" };
  }
}

export function createFirstAdminOAuthTransactionRepository(): FirstAdminOAuthTransactionRepository {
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
        if (result === undefined) throw new Error("First-admin callback transaction returned no result");
        return result;
      } finally {
        await session.endSession();
      }
    },
    async hasActivePlatformAdmin(session) {
      const grants = await AccessGrant.find({ role: "admin", status: "active", scopeId: null })
        .select({ userId: 1 }).session(session).lean();
      if (grants.length === 0) return false;
      return (await UserAccount.exists({
        _id: { $in: grants.map((grant) => grant.userId) },
        status: "active",
      }).session(session)) !== null;
    },
    async hasPriorBootstrapAudit(session) {
      return (await AuditEvent.exists({ action: "auth.first_admin.bootstrapped" }).session(session)) !== null;
    },
    async findIdentity(provider, subject, session) {
      const identity = await AuthIdentity.findOne({ provider, providerAccountId: subject })
        .select({ userId: 1 }).session(session).lean();
      return identity ? { userId: identity.userId.toString() } : null;
    },
    async findAccount(userId, session) {
      const account = await UserAccount.findById(userId)
        .select({ email: 1, status: 1, emailVerified: 1 }).session(session).lean();
      return account ? {
        id: account._id.toString(),
        email: account.email,
        status: account.status,
        emailVerified: account.emailVerified,
      } : null;
    },
    async findAccountByEmail(email, session) {
      const account = await UserAccount.findOne({ email })
        .select({ email: 1, status: 1, emailVerified: 1 }).session(session).lean();
      return account ? {
        id: account._id.toString(),
        email: account.email,
        status: account.status,
        emailVerified: account.emailVerified,
      } : null;
    },
    async createAccount(email, verifiedAt, session) {
      const [account] = await UserAccount.create([{ email, emailVerified: verifiedAt, status: "active" }], { session });
      if (!account) throw new Error("Owner account creation returned no record");
      return { id: account._id.toString() };
    },
    async createIdentity(provider, subject, userId, session) {
      await AuthIdentity.create([{ provider, providerAccountId: subject, userId: new Types.ObjectId(userId) }], { session });
    },
    async enableProviderWithSerializationGuard(provider, userId, session) {
      const initial = await AuthMethodSettings.findOneAndUpdate(
        { key: "primary" },
        { $setOnInsert: { key: "primary" } },
        { upsert: true, new: true, setDefaultsOnInsert: true, session },
      ).lean();
      if (!initial || !Number.isInteger(initial.revision) || initial.revision < 1 ||
          initial.revision >= Number.MAX_SAFE_INTEGER ||
          !validSettings(initial.methods) || initial.methods.some((entry: { methodId: AuthMethodId; enabled: boolean }) =>
            entry.enabled && entry.methodId !== provider)) return null;
      const nextMethods = initial.methods.map((entry: { methodId: AuthMethodId; enabled: boolean; position: number }) => ({
        methodId: entry.methodId,
        enabled: entry.methodId === provider,
        position: entry.position,
      }));
      const updated = await AuthMethodSettings.findOneAndUpdate(
        { key: "primary", revision: initial.revision },
        {
          $set: {
            methods: nextMethods,
            revision: initial.revision + 1,
            updatedBy: null,
            changeReason: "One-time first platform administrator OAuth callback",
          },
        },
        { new: true, runValidators: true, session },
      ).lean();
      if (!updated) return null;
      if (updated.revision !== initial.revision + 1 ||
          !validSettings(updated.methods) ||
          JSON.stringify([...updated.methods].sort((a, b) => a.position - b.position)) !==
            JSON.stringify([...nextMethods].sort((a, b) => a.position - b.position))) {
        throw new Error("Invalid bootstrap settings version");
      }
      await AuditEvent.create([{
        actorType: "system",
        actorUserId: null,
        action: "auth.methods.bootstrapped",
        targetType: "auth_method_settings",
        targetId: "primary",
        scopeType: "bootstrap_owner",
        scopeId: userId,
        outcome: "success",
        reason: "One-time controlled first administrator settings bootstrap",
        requestId: null,
        changedFields: ["methods", "revision", "updatedBy", "changeReason"],
        authSettingsTransition: {
          before: { revision: initial.revision, methods: initial.methods },
          after: { revision: updated.revision, methods: updated.methods },
        },
      }], { session });
      return updated.revision;
    },
    async createAdminGrant(userId, session) {
      await AccessGrant.create([{
        userId: new Types.ObjectId(userId),
        role: "admin",
        scopeId: null,
        grantOrigin: "first-admin-bootstrap",
        grantedBy: null,
      }], { session });
    },
    async appendAudit(userId, provider, session) {
      await AuditEvent.create([{
        actorType: "system",
        actorUserId: null,
        action: "auth.first_admin.bootstrapped",
        targetType: "access_grant",
        targetId: userId,
        scopeType: "provider",
        scopeId: provider,
        outcome: "success",
        reason: "One-time verified owner OAuth callback bootstrap",
        requestId: null,
        changedFields: ["role", "scopeId", "status", "grantOrigin", "grantedBy", "auth_identity", "auth_method_settings.methods", "auth_method_settings.revision"],
      }], { session });
    },
  };
}
