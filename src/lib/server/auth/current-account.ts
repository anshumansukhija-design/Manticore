import "server-only";

import mongoose, { type ClientSession } from "mongoose";
import { readActiveSession, resolveSessionIdentity } from "./session-authority";
import {
  canAccessPlatformRole,
  type PlatformRole,
  type TrustedAccessGrant,
} from "./authorization-policy";

const objectIdPattern = /^[a-f0-9]{24}$/i;
const grantRoles = new Set(["seller", "support", "admin"]);

export type CurrentAccount = {
  id: string;
  email: string;
  status: "active";
  grants: TrustedAccessGrant[];
};

type RawGrant = {
  userId: string;
  role: string;
  status: string;
  scopeId: string | null;
};

export interface CurrentAccountRepository {
  connect(): Promise<void>;
  findAccountById(userId: string): Promise<{
    id: string;
    email: string;
    status: string;
  } | null>;
  listActiveGrants(userId: string): Promise<RawGrant[]>;
}

function normalizeObjectId(value: unknown): string | null {
  if (typeof value !== "string" || !objectIdPattern.test(value.trim())) return null;
  return value.trim().toLowerCase();
}

function isValidGrant(grant: RawGrant, accountId: string): grant is TrustedAccessGrant {
  const grantUserId = normalizeObjectId(grant.userId);
  if (!grantUserId || grantUserId !== accountId || grant.status !== "active") return false;
  if (!grantRoles.has(grant.role)) return false;

  if (grant.role === "seller") {
    return normalizeObjectId(grant.scopeId) !== null;
  }

  return (grant.role === "support" || grant.role === "admin") && grant.scopeId === null;
}

/**
 * Re-check the canonical account and active grants on the server.
 * The session ID is an identity pointer only; permissions come from persisted
 * AccessGrant records and are never read from session/request role fields.
 */
export async function loadCurrentAccount(
  sessionUserId: unknown,
  repository: CurrentAccountRepository = createCurrentAccountRepository(),
): Promise<CurrentAccount | null> {
  const userId = normalizeObjectId(sessionUserId);
  if (!userId) return null;

  try {
    await repository.connect();
    const account = await repository.findAccountById(userId);
    if (
      !account ||
      normalizeObjectId(account.id) !== userId ||
      account.status !== "active" ||
      typeof account.email !== "string"
    ) return null;

    const rawGrants = await repository.listActiveGrants(userId);
    if (!Array.isArray(rawGrants)) return null;

    const grants: TrustedAccessGrant[] = rawGrants
      .filter((grant) => isValidGrant(grant, userId))
      .map((grant) => ({
        userId,
        role: grant.role as TrustedAccessGrant["role"],
        status: "active",
        scopeId: grant.role === "seller" ? normalizeObjectId(grant.scopeId) : null,
      }));

    return { id: userId, email: account.email, status: "active", grants };
  } catch {
    return null;
  }
}

export function hasCurrentPlatformRole(
  account: CurrentAccount | null | undefined,
  requiredRole: PlatformRole,
): boolean {
  if (!account || account.status !== "active") return false;
  return canAccessPlatformRole({
    accountStatus: account.status,
    userId: account.id,
    requiredRole,
    grants: account.grants,
  });
}

/** Resolve and validate the verified binding and roles in one read snapshot. */
export async function getCurrentSessionAccount(): Promise<{ account: CurrentAccount; sessionId: string } | null> {
  try {
    const identity = await resolveSessionIdentity();
    if (!identity) return null;
    const { connectToDatabase } = await import("../db");
    await connectToDatabase();
    return await mongoose.connection.transaction(async session => {
      if (!await readActiveSession(identity.userId, session, identity.sessionId)) return null;
      const account = await loadCurrentAccount(identity.userId, createCurrentAccountRepository(session));
      return account ? { account, sessionId: identity.sessionId } : null;
    }, { readConcern: { level: "snapshot" } });
  } catch {
    return null;
  }
}

export async function getCurrentAccount(): Promise<CurrentAccount | null> {
  return (await getCurrentSessionAccount())?.account ?? null;
}

export async function getCurrentPlatformAccount(
  requiredRole: PlatformRole,
): Promise<CurrentAccount | null> {
  const account = await getCurrentAccount();
  return hasCurrentPlatformRole(account, requiredRole) ? account : null;
}

function createCurrentAccountRepository(session?: ClientSession): CurrentAccountRepository {
  return {
    async connect() {
      const { connectToDatabase } = await import("../db");
      await connectToDatabase();
    },

    async findAccountById(userId) {
      const { UserAccount } = await import("../models/user-account");
      const account = await UserAccount.findById(userId)
        .select({ email: 1, status: 1 })
        .session(session ?? null).lean();
      return account
        ? {
            id: account._id.toString(),
            email: account.email,
            status: account.status,
          }
        : null;
    },

    async listActiveGrants(userId) {
      const { AccessGrant } = await import("../models/access-grant");
      const grants = await AccessGrant.find({ userId, status: "active" })
        .select({ userId: 1, role: 1, status: 1, scopeId: 1 })
        .session(session ?? null).lean();
      return grants.map((grant) => ({
        userId: grant.userId.toString(),
        role: grant.role,
        status: grant.status,
        scopeId: grant.scopeId === null ? null : grant.scopeId?.toString() ?? "invalid",
      }));
    },
  };
}
