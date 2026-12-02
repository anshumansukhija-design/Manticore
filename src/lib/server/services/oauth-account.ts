import "server-only";

import { AuthIdentity } from "../models/auth-identity";
import { AuthMethodSettings } from "../models/auth-method-settings";
import { UserAccount } from "../models/user-account";
import { AccessGrant } from "../models/access-grant";
import { getAuthMethodReadiness } from "../auth/auth-method-readiness";
import {
  decideOAuthIdentity,
  type OAuthProviderId,
} from "../auth/oauth-identity-policy";
import { isFirstAdminOAuthBootstrapAllowed } from "../auth/first-admin-oauth-bootstrap-policy";
import { bootstrapFirstAdminOAuth } from "./first-admin-oauth-transaction";

export interface OAuthAccountRepository {
  connect(): Promise<void>;
  isMethodEnabled(provider: OAuthProviderId): Promise<boolean>;
  hasActivePlatformAdmin(): Promise<boolean>;
  findIdentity(
    provider: OAuthProviderId,
    providerAccountId: string,
  ): Promise<{ userId: string } | null>;
  findAccountById(
    userId: string,
  ): Promise<{ id: string; status: string } | null>;
  emailExists(email: string): Promise<boolean>;
  createUser(email: string, verifiedAt: Date): Promise<{ id: string }>;
  createIdentity(
    provider: OAuthProviderId,
    providerAccountId: string,
    userId: string,
  ): Promise<void>;
  cleanupUserIfUnlinked(userId: string, email: string): Promise<void>;
}

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function isEmailCandidate(value: string): boolean {
  const email = normalizeEmail(value);
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isProvider(value: unknown): value is OAuthProviderId {
  return value === "google" || value === "apple";
}

async function resolveActiveIdentity(
  repository: OAuthAccountRepository,
  userId: string,
): Promise<string | null> {
  const account = await repository.findAccountById(userId);
  return account?.status === "active" ? account.id : null;
}

async function findWinningIdentity(
  repository: OAuthAccountRepository,
  provider: OAuthProviderId,
  providerAccountId: string,
): Promise<string | null> {
  const identity = await repository.findIdentity(provider, providerAccountId);
  if (!identity) return null;
  return resolveActiveIdentity(repository, identity.userId);
}

/**
 * Resolve an Auth.js-validated OAuth callback to a canonical UserAccount.
 * This service does not create a session and must only be called from a
 * trusted provider callback. It returns null for all denied/error outcomes.
 */
export async function resolveOAuthAccount(
  input: {
    provider: string;
    providerAccountId: string;
    providerEmail?: string | null;
    providerEmailVerified?: boolean;
  },
  repository: OAuthAccountRepository = createOAuthAccountRepository(),
  configuredBootstrapEmail: string | null | undefined = process.env.MANTICORE_BOOTSTRAP_ADMIN_EMAIL,
  bootstrapper: typeof bootstrapFirstAdminOAuth = bootstrapFirstAdminOAuth,
): Promise<string | null> {
  if (!isProvider(input.provider)) return null;
  if (
    typeof input.providerAccountId !== "string" ||
    input.providerAccountId.length < 1 ||
    input.providerAccountId.length > 255 ||
    input.providerAccountId !== input.providerAccountId.trim()
  ) return null;

  try {
    await repository.connect();

    const methodEnabled = await repository.isMethodEnabled(input.provider);
    const activeAdminExists = await repository.hasActivePlatformAdmin();
    const bootstrapAllowed = isFirstAdminOAuthBootstrapAllowed({
      provider: input.provider,
      providerEmail: input.providerEmail,
      providerEmailVerified: input.providerEmailVerified === true,
      configuredBootstrapEmail,
      activePlatformAdminState: activeAdminExists ? "present" : "absent",
    });

    // First-owner bootstrap is a narrow exception even if the provider was
    // already enabled by an earlier setup step. It is still denied whenever
    // an active platform administrator exists.
    if (bootstrapAllowed) {
      const result = await bootstrapper({
        provider: input.provider,
        providerAccountId: input.providerAccountId,
        providerEmail: input.providerEmail,
        providerEmailVerified: input.providerEmailVerified === true,
      }, { configuredOwnerEmail: configuredBootstrapEmail });
      return result.ok ? result.userId : null;
    }

    if (!methodEnabled) return null;

    const identity = await repository.findIdentity(
      input.provider,
      input.providerAccountId,
    );

    let existingIdentity:
      | { userId: string; accountStatus: string }
      | null = null;

    if (identity) {
      const account = await repository.findAccountById(identity.userId);
      existingIdentity = {
        userId: identity.userId,
        accountStatus: account?.status ?? "missing",
      };
    }

    let existingEmailAccountExists: boolean | undefined;
    if (
      !identity &&
      input.providerEmailVerified === true &&
      typeof input.providerEmail === "string" &&
      isEmailCandidate(input.providerEmail)
    ) {
      const email = normalizeEmail(input.providerEmail);
      existingEmailAccountExists = await repository.emailExists(email);
    }

    const decision = decideOAuthIdentity({
      methodEnabled: methodEnabled || bootstrapAllowed,
      provider: input.provider,
      providerAccountId: input.providerAccountId,
      existingIdentity,
      providerEmail: input.providerEmail,
      providerEmailVerified: input.providerEmailVerified,
      existingEmailAccountExists,
    });

    if (decision.kind === "deny") return null;
    if (decision.kind === "allow-existing") return decision.userId;

    let createdUser: { id: string };
    try {
      createdUser = await repository.createUser(decision.email, new Date());
    } catch {
      // A concurrent callback may have created the same provider identity.
      return findWinningIdentity(
        repository,
        decision.provider,
        decision.providerAccountId,
      );
    }

    try {
      await repository.createIdentity(
        decision.provider,
        decision.providerAccountId,
        createdUser.id,
      );
      return createdUser.id;
    } catch {
      const winner = await findWinningIdentity(
        repository,
        decision.provider,
        decision.providerAccountId,
      );

      if (winner) {
        if (winner !== createdUser.id) {
          await repository.cleanupUserIfUnlinked(createdUser.id, decision.email);
        }
        return winner;
      }

      await repository.cleanupUserIfUnlinked(createdUser.id, decision.email);
      return null;
    }
  } catch {
    // Auth callbacks must fail closed without returning database/provider details.
    return null;
  }
}

function createOAuthAccountRepository(): OAuthAccountRepository {
  return {
    async hasActivePlatformAdmin() {
      const activeGrants = await AccessGrant.find({
        role: "admin",
        status: "active",
        scopeId: null,
      })
        .select({ userId: 1 })
        .lean();

      if (activeGrants.length === 0) return false;

      return (await UserAccount.exists({
        _id: { $in: activeGrants.map((grant) => grant.userId) },
        status: "active",
      })) !== null;
    },

    async connect() {
      const { connectToDatabase } = await import("../db");
      await connectToDatabase();
    },

    async isMethodEnabled(provider) {
      const methodId = provider === "google" ? "google" : "apple";
      const readiness = getAuthMethodReadiness().find(
        (item) => item.methodId === methodId,
      );
      if (!readiness?.canEnable) return false;

      const settings = await AuthMethodSettings.findOne({ key: "primary" })
        .select({ methods: 1 })
        .lean();
      const methods = settings?.methods as unknown as
        | Array<{ methodId: string; enabled: boolean }>
        | undefined;
      return methods?.some(
        (entry: { methodId: string; enabled: boolean }) =>
          entry.methodId === methodId && entry.enabled === true,
      ) === true;
    },

    async findIdentity(provider, providerAccountId) {
      const identity = await AuthIdentity.findOne({
        provider,
        providerAccountId,
      })
        .select({ userId: 1 })
        .lean();
      return identity ? { userId: identity.userId.toString() } : null;
    },

    async findAccountById(userId) {
      const account = await UserAccount.findById(userId)
        .select({ status: 1 })
        .lean();
      return account
        ? { id: account._id.toString(), status: account.status }
        : null;
    },

    async emailExists(email) {
      return (await UserAccount.exists({ email })) !== null;
    },

    async createUser(email, verifiedAt) {
      const account = await UserAccount.create({
        email,
        emailVerified: verifiedAt,
      });
      return { id: account._id.toString() };
    },

    async createIdentity(provider, providerAccountId, userId) {
      await AuthIdentity.create({ provider, providerAccountId, userId });
    },

    async cleanupUserIfUnlinked(userId, email) {
      const linkedIdentity = await AuthIdentity.exists({ userId });
      if (!linkedIdentity) {
        await UserAccount.deleteOne({ _id: userId, email });
      }
    },
  };
}
