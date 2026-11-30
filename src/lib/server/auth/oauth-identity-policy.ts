import type { AccountStatus } from "./authorization-policy";

export type OAuthProviderId = "google" | "apple";

export type OAuthIdentityPolicyDecision =
  | { kind: "allow-existing"; userId: string }
  | {
      kind: "create-account";
      provider: OAuthProviderId;
      providerAccountId: string;
      email: string;
    }
  | {
      kind: "deny";
      reason:
        | "method-disabled"
        | "invalid-provider-identity"
        | "identity-account-unavailable"
        | "provider-email-unverified"
        | "provider-email-invalid"
        | "email-account-exists"
        | "email-conflict-check-unavailable";
    };

const objectIdPattern = /^[a-f0-9]{24}$/i;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isObjectId(value: unknown): value is string {
  return typeof value === "string" && objectIdPattern.test(value.trim());
}

function isValidProviderSubject(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length >= 1 &&
    value.length <= 255 &&
    value === value.trim() &&
    !/[\u0000-\u001f\u007f]/.test(value)
  );
}

function normalizeVerifiedEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !emailPattern.test(email)) return null;
  return email;
}

/**
 * Decide whether a validated OAuth callback can resolve an account.
 * The caller must load identity/account/email-conflict state from trusted DB
 * queries and pass provider verification results from the provider adapter.
 */
export function decideOAuthIdentity(input: {
  methodEnabled: boolean;
  provider: OAuthProviderId | string;
  providerAccountId: string;
  existingIdentity:
    | { userId: string; accountStatus: AccountStatus | string }
    | null
    | undefined;
  providerEmail?: string | null;
  providerEmailVerified?: boolean;
  existingEmailAccountExists?: boolean;
}): OAuthIdentityPolicyDecision {
  if (input.methodEnabled !== true) {
    return { kind: "deny", reason: "method-disabled" };
  }

  if (
    (input.provider !== "google" && input.provider !== "apple") ||
    !isValidProviderSubject(input.providerAccountId)
  ) {
    return { kind: "deny", reason: "invalid-provider-identity" };
  }

  if (input.existingIdentity === undefined) {
    return { kind: "deny", reason: "identity-account-unavailable" };
  }

  if (input.existingIdentity !== null) {
    if (
      !isObjectId(input.existingIdentity.userId) ||
      input.existingIdentity.accountStatus !== "active"
    ) {
      return { kind: "deny", reason: "identity-account-unavailable" };
    }

    return {
      kind: "allow-existing",
      userId: input.existingIdentity.userId.trim().toLowerCase(),
    };
  }

  if (input.providerEmailVerified !== true) {
    return { kind: "deny", reason: "provider-email-unverified" };
  }

  const email = normalizeVerifiedEmail(input.providerEmail);
  if (!email) return { kind: "deny", reason: "provider-email-invalid" };

  if (typeof input.existingEmailAccountExists !== "boolean") {
    return { kind: "deny", reason: "email-conflict-check-unavailable" };
  }
  if (input.existingEmailAccountExists) {
    // Linking an existing account requires a separately authenticated link flow.
    return { kind: "deny", reason: "email-account-exists" };
  }

  return {
    kind: "create-account",
    provider: input.provider,
    providerAccountId: input.providerAccountId,
    email,
  };
}
