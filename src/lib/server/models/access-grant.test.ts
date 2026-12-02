import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose, { Types } from "mongoose";
import { AccessGrant } from "./access-grant";

function hasValidationErrorAt(error: unknown, path: string): boolean {
  return error instanceof mongoose.Error.ValidationError && path in error.errors;
}

function grantInput(overrides: Record<string, unknown> = {}) {
  return {
    userId: new Types.ObjectId(),
    role: "seller",
    scopeId: new Types.ObjectId(),
    grantedBy: new Types.ObjectId(),
    ...overrides,
  };
}

test("AccessGrant defaults to active and records its grant actor", async () => {
  const grant = new AccessGrant(grantInput());
  await grant.validate();

  assert.equal(grant.status, "active");
  assert.equal(grant.grantedBy instanceof Types.ObjectId, true);
  assert.equal(grant.grantedAt instanceof Date, true);
  assert.equal(grant.revokedBy, null);
  assert.equal(grant.revokedAt, null);
});

test("AccessGrant requires account and grantor references", async () => {
  const missingUser = new AccessGrant({
    role: "admin",
    grantedBy: new Types.ObjectId(),
  });
  await assert.rejects(missingUser.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "userId"),
  );

  const missingGrantor = new AccessGrant({
    userId: new Types.ObjectId(),
    role: "admin",
  });
  await assert.rejects(missingGrantor.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "grantedBy"),
  );
});


test("AccessGrant rejects malformed account and grantor IDs", async () => {
  const malformedUser = new AccessGrant(grantInput({ userId: "not-an-object-id" }));
  await assert.rejects(malformedUser.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "userId"),
  );

  const malformedGrantor = new AccessGrant(
    grantInput({ grantedBy: "not-an-object-id" }),
  );
  await assert.rejects(malformedGrantor.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "grantedBy"),
  );
});

test("AccessGrant restricts role and status", async () => {
  const invalidRole = new AccessGrant(grantInput({ role: "owner" }));
  await assert.rejects(invalidRole.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "role"),
  );

  const invalidStatus = new AccessGrant(grantInput({ status: "pending" }));
  await assert.rejects(invalidStatus.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "status"),
  );
});

test("seller grants require a scope and platform grants are unscoped", async () => {
  const missingSellerScope = new AccessGrant(grantInput({ scopeId: null }));
  await assert.rejects(missingSellerScope.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "scopeId"),
  );

  const scopedAdmin = new AccessGrant(
    grantInput({ role: "admin", scopeId: new Types.ObjectId() }),
  );
  await assert.rejects(scopedAdmin.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "scopeId"),
  );

  const admin = new AccessGrant(grantInput({ role: "admin", scopeId: null }));
  await admin.validate();
});

test("revoked grants require actor and timestamp; active grants cannot carry them", async () => {
  const incompleteRevocation = new AccessGrant(
    grantInput({ status: "revoked", revokedBy: new Types.ObjectId() }),
  );
  await assert.rejects(incompleteRevocation.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "status"),
  );

  const completeRevocation = new AccessGrant(
    grantInput({
      status: "revoked",
      revokedBy: new Types.ObjectId(),
      revokedAt: new Date(),
    }),
  );
  await completeRevocation.validate();

  const activeWithRevocation = new AccessGrant(
    grantInput({ revokedAt: new Date() }),
  );
  await assert.rejects(activeWithRevocation.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "status"),
  );
});

test("AccessGrant strict schema rejects credential and arbitrary privilege fields", () => {
  assert.throws(
    () => new AccessGrant(grantInput({ passwordHash: "secret" })),
    /passwordHash/,
  );
  assert.throws(
    () => new AccessGrant(grantInput({ permissions: ["root"] })),
    /permissions/,
  );
});

test("AccessGrant declares unique active user-role-scope and lookup indexes", () => {
  const indexes = AccessGrant.schema.indexes();
  const activeGrantIndex = indexes.find(([keys, options]) =>
    keys.userId === 1 &&
    keys.role === 1 &&
    keys.scopeId === 1 &&
    options.unique === true,
  );

  assert.ok(activeGrantIndex);
  assert.deepEqual(activeGrantIndex?.[1].partialFilterExpression, {
    status: "active",
  });
  assert.ok(indexes.some(([keys]) => keys.role === 1 && keys.status === 1));
});


test("system bootstrap grants require an unscoped admin role and no user grantor", async () => {
  const system = new AccessGrant(grantInput({
    role: "admin", scopeId: null, grantOrigin: "first-admin-bootstrap", grantedBy: null,
  }));
  await system.validate();
  assert.equal(system.grantedBy, null);
  for (const overrides of [
    { role: "seller", scopeId: new Types.ObjectId() },
    { role: "support" },
    { grantedBy: new Types.ObjectId() },
  ]) {
    const invalid = new AccessGrant(grantInput({
      role: "admin", scopeId: null, grantOrigin: "first-admin-bootstrap", grantedBy: null, ...overrides,
    }));
    await assert.rejects(invalid.validate(), (error: unknown) => hasValidationErrorAt(error, "grantOrigin"));
  }
});
