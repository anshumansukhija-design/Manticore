import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { UserAccount } from "./user-account";

function hasValidationErrorAt(error: unknown, path: string): boolean {
  return error instanceof mongoose.Error.ValidationError && path in error.errors;
}

test("UserAccount normalizes email and defaults to an active unverified account", async () => {
  const account = new UserAccount({ email: "  Customer@Example.COM  " });
  await account.validate();

  assert.equal(account.email, "customer@example.com");
  assert.equal(account.status, "active");
  assert.equal(account.emailVerified, null);
  assert.equal(account.name, null);
  assert.equal(account.image, null);
});

test("UserAccount requires a syntactically valid email", async () => {
  const missingEmail = new UserAccount({ name: "Customer" });
  await assert.rejects(missingEmail.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "email"),
  );

  const malformedEmail = new UserAccount({ email: "not-an-email" });
  await assert.rejects(malformedEmail.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "email"),
  );
});

test("UserAccount restricts lifecycle status", async () => {
  const suspended = new UserAccount({
    email: "customer@example.com",
    status: "suspended",
  });
  await suspended.validate();
  assert.equal(suspended.status, "suspended");

  const invalidStatus = new UserAccount({
    email: "customer@example.com",
    status: "admin",
  });
  await assert.rejects(invalidStatus.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "status"),
  );
});

test("UserAccount strict schema rejects privilege and password fields", () => {
  assert.throws(
    () => new UserAccount({ email: "customer@example.com", role: "admin" }),
    /role/,
  );
  assert.throws(
    () => new UserAccount({ email: "customer@example.com", passwordHash: "secret" }),
    /passwordHash/,
  );
  assert.throws(
    () => new UserAccount({ email: "customer@example.com", sellerId: "seller" }),
    /sellerId/,
  );
});

test("UserAccount declares unique normalized-email and lifecycle indexes", () => {
  const indexes = UserAccount.schema.indexes();

  assert.ok(indexes.some(([keys, options]) =>
    keys.email === 1 && options.unique === true,
  ));
  assert.ok(indexes.some(([keys]) => keys.status === 1 && keys.createdAt === -1));
});
