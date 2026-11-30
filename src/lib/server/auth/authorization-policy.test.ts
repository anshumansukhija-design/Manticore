import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canAccessOwnedResource,
  canAccessPlatformRole,
  canAccessSellerShop,
  isActiveAccount,
  type TrustedAccessGrant,
} from "./authorization-policy";

const USER = "64a000000000000000000001";
const OTHER_USER = "64a000000000000000000002";
const SHOP = "64a000000000000000000010";
const OTHER_SHOP = "64a000000000000000000011";

function grant(overrides: Partial<TrustedAccessGrant> = {}): TrustedAccessGrant {
  return {
    userId: USER,
    role: "seller",
    status: "active",
    scopeId: SHOP,
    ...overrides,
  };
}

test("only active accounts are eligible for private access", () => {
  assert.equal(isActiveAccount("active"), true);
  assert.equal(isActiveAccount("suspended"), false);
  assert.equal(isActiveAccount("closed"), false);
  assert.equal(isActiveAccount(undefined), false);
});

test("owned resource access requires an active account and exact owner identity", () => {
  assert.equal(
    canAccessOwnedResource({ accountStatus: "active", userId: USER, ownerId: USER }),
    true,
  );
  assert.equal(
    canAccessOwnedResource({ accountStatus: "active", userId: USER, ownerId: OTHER_USER }),
    false,
  );
  assert.equal(
    canAccessOwnedResource({ accountStatus: "suspended", userId: USER, ownerId: USER }),
    false,
  );
  assert.equal(
    canAccessOwnedResource({ accountStatus: "active", userId: "", ownerId: USER }),
    false,
  );
  assert.equal(
    canAccessOwnedResource({ accountStatus: "active", userId: USER, ownerId: null }),
    false,
  );
});

test("seller access requires active seller grant for exact user and shop", () => {
  const input = { accountStatus: "active", userId: USER, shopId: SHOP, grants: [grant()] };
  assert.equal(canAccessSellerShop(input), true);
  assert.equal(canAccessSellerShop({ ...input, shopId: OTHER_SHOP }), false);
  assert.equal(canAccessSellerShop({ ...input, userId: OTHER_USER }), false);
  assert.equal(canAccessSellerShop({ ...input, accountStatus: "closed" }), false);
});

test("seller access denies missing, revoked and platform-only grants", () => {
  const base = { accountStatus: "active", userId: USER, shopId: SHOP };
  assert.equal(canAccessSellerShop({ ...base, grants: [] }), false);
  assert.equal(
    canAccessSellerShop({ ...base, grants: [grant({ status: "revoked" })] }),
    false,
  );
  assert.equal(
    canAccessSellerShop({ ...base, grants: [grant({ role: "admin", scopeId: null })] }),
    false,
  );
  assert.equal(canAccessSellerShop({ ...base, grants: undefined }), false);
  assert.equal(
    canAccessSellerShop({ ...base, grants: [null] as unknown as TrustedAccessGrant[] }),
    false,
  );
});

test("platform roles require matching active unscoped grant and do not inherit", () => {
  const supportGrant = grant({ role: "support", scopeId: null });
  const input = {
    accountStatus: "active",
    userId: USER,
    requiredRole: "support" as const,
    grants: [supportGrant],
  };
  assert.equal(canAccessPlatformRole(input), true);
  assert.equal(canAccessPlatformRole({ ...input, requiredRole: "admin" }), false);
  assert.equal(canAccessPlatformRole({ ...input, userId: OTHER_USER }), false);
  assert.equal(
    canAccessPlatformRole({
      ...input,
      grants: [grant({ role: "support", scopeId: SHOP })],
    }),
    false,
  );
  assert.equal(
    canAccessPlatformRole({
      ...input,
      grants: [grant({ role: "support", status: "revoked", scopeId: null })],
    }),
    false,
  );
  assert.equal(canAccessPlatformRole({ ...input, accountStatus: "suspended" }), false);
  assert.equal(
    canAccessPlatformRole({
      ...input,
      grants: [null] as unknown as TrustedAccessGrant[],
    }),
    false,
  );
});

test("identity comparisons trim and normalize case", () => {
  assert.equal(
    canAccessOwnedResource({
      accountStatus: "active",
      userId: "  ABC123 ",
      ownerId: "abc123",
    }),
    true,
  );
});
