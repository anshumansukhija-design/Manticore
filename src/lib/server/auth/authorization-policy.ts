/**
 * Pure authorization policy. Callers must pass an authenticated account ID and
 * access grants loaded from trusted server-side storage. Never pass client
 * submitted roles or grants into these functions.
 */
export type AccountStatus = "active" | "suspended" | "closed";
export type PlatformRole = "support" | "admin";

export interface TrustedAccessGrant {
  userId: string;
  role: "seller" | PlatformRole;
  status: "active" | "revoked";
  /** Seller grants are scoped to a Shop ID; platform grants use null. */
  scopeId: string | null;
}

/** Platform grants require scalar canonical fields and an explicit BSON null scope. */
export const exactPlatformGrantShape = {
  $expr: { $and: [
    { $eq: [{ $type: "$userId" }, "objectId"] },
    { $eq: [{ $type: "$role" }, "string"] },
    { $eq: [{ $type: "$status" }, "string"] },
    { $eq: [{ $type: "$scopeId" }, "null"] },
  ] },
};

function normalizedId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  return normalized.length > 0 ? normalized : null;
}

export function isActiveAccount(status: AccountStatus | string | null | undefined): boolean {
  return status === "active";
}

export function canAccessOwnedResource(input: {
  accountStatus: AccountStatus | string | null | undefined;
  userId: string | null | undefined;
  ownerId: string | null | undefined;
}): boolean {
  if (!isActiveAccount(input.accountStatus)) return false;
  const userId = normalizedId(input.userId);
  const ownerId = normalizedId(input.ownerId);
  return userId !== null && ownerId !== null && userId === ownerId;
}

export function canAccessSellerShop(input: {
  accountStatus: AccountStatus | string | null | undefined;
  userId: string | null | undefined;
  shopId: string | null | undefined;
  grants: readonly TrustedAccessGrant[] | null | undefined;
}): boolean {
  if (!isActiveAccount(input.accountStatus) || !Array.isArray(input.grants)) {
    return false;
  }

  const userId = normalizedId(input.userId);
  const shopId = normalizedId(input.shopId);
  if (!userId || !shopId) return false;

  return input.grants.some((grant) =>
    grant !== null &&
    typeof grant === "object" &&
    grant.status === "active" &&
    grant.role === "seller" &&
    normalizedId(grant.userId) === userId &&
    normalizedId(grant.scopeId) === shopId
  );
}

export function canAccessPlatformRole(input: {
  accountStatus: AccountStatus | string | null | undefined;
  userId: string | null | undefined;
  requiredRole: PlatformRole;
  grants: readonly TrustedAccessGrant[] | null | undefined;
}): boolean {
  if (!isActiveAccount(input.accountStatus) || !Array.isArray(input.grants)) {
    return false;
  }

  const userId = normalizedId(input.userId);
  if (!userId) return false;

  return input.grants.some((grant) =>
    grant !== null &&
    typeof grant === "object" &&
    grant.status === "active" &&
    grant.role === input.requiredRole &&
    normalizedId(grant.userId) === userId &&
    grant.scopeId === null
  );
}
