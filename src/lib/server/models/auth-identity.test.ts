import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { AuthIdentity } from "./auth-identity";

function hasValidationErrorAt(error: unknown, path: string): boolean {
  return error instanceof mongoose.Error.ValidationError && path in error.errors;
}

const userId = new mongoose.Types.ObjectId();

test("AuthIdentity accepts provider subject and canonical UserAccount reference", async () => {
  const identity = new AuthIdentity({
    provider: "google",
    providerAccountId: "GoogleSubjectABC123",
    userId,
  });
  await identity.validate();

  assert.equal(identity.provider, "google");
  assert.equal(identity.providerAccountId, "GoogleSubjectABC123");
  assert.equal(identity.userId.toString(), userId.toString());
});

test("AuthIdentity preserves case-sensitive opaque provider subjects", async () => {
  const identity = new AuthIdentity({
    provider: "apple",
    providerAccountId: "001A-CaseSensitive",
    userId,
  });
  await identity.validate();

  assert.equal(identity.providerAccountId, "001A-CaseSensitive");
});

test("AuthIdentity rejects missing, blank and unsupported provider identity data", async () => {
  const missingSubject = new AuthIdentity({ provider: "google", userId });
  await assert.rejects(missingSubject.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "providerAccountId"),
  );

  const blankSubject = new AuthIdentity({
    provider: "google",
    providerAccountId: "   ",
    userId,
  });
  await assert.rejects(blankSubject.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "providerAccountId"),
  );

  const unsupportedProvider = new AuthIdentity({
    provider: "facebook",
    providerAccountId: "subject",
    userId,
  });
  await assert.rejects(unsupportedProvider.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "provider"),
  );
});

test("AuthIdentity requires a valid canonical UserAccount ID", async () => {
  const missingUser = new AuthIdentity({
    provider: "google",
    providerAccountId: "subject",
  });
  await assert.rejects(missingUser.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "userId"),
  );

  const invalidUser = new AuthIdentity({
    provider: "google",
    providerAccountId: "subject",
    userId: "not-an-object-id",
  });
  await assert.rejects(invalidUser.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "userId"),
  );
});

test("AuthIdentity rejects email, tokens, scopes and privilege fields", () => {
  for (const extra of [
    { email: "user@example.com" },
    { accessToken: "token" },
    { refreshToken: "token" },
    { idToken: "token" },
    { role: "admin" },
  ]) {
    assert.throws(
      () => new AuthIdentity({
        provider: "google",
        providerAccountId: "subject",
        userId,
        ...extra,
      }),
      /email|accessToken|refreshToken|idToken|role/,
    );
  }
});

test("AuthIdentity declares unique provider-subject and account-provider indexes", () => {
  const indexes = AuthIdentity.schema.indexes();

  assert.ok(indexes.some(([keys, options]) =>
    keys.provider === 1 &&
    keys.providerAccountId === 1 &&
    options.unique === true,
  ));
  assert.ok(indexes.some(([keys, options]) =>
    keys.userId === 1 &&
    keys.provider === 1 &&
    options.unique === true,
  ));
});
