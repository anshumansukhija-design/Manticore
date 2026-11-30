import assert from "node:assert/strict";
import { test } from "node:test";
import { decideOAuthIdentity } from "./oauth-identity-policy";

const subject = "ProviderSubject-ABC123";
const userId = "aaaaaaaaaaaaaaaaaaaaaaaa";

function baseInput(
  overrides: Partial<Parameters<typeof decideOAuthIdentity>[0]> = {},
) {
  return {
    methodEnabled: true,
    provider: "google",
    providerAccountId: subject,
    existingIdentity: null,
    providerEmail: " Customer@Example.COM ",
    providerEmailVerified: true,
    existingEmailAccountExists: false,
    ...overrides,
  };
}

test("resolves an existing provider identity without requiring repeated email claim", () => {
  const decision = decideOAuthIdentity(baseInput({
    existingIdentity: { userId, accountStatus: "active" },
    providerEmail: null,
    providerEmailVerified: false,
  }));

  assert.deepEqual(decision, { kind: "allow-existing", userId });
});

test("creates a new-account decision only for verified email with no existing account", () => {
  assert.deepEqual(decideOAuthIdentity(baseInput()), {
    kind: "create-account",
    provider: "google",
    providerAccountId: subject,
    email: "customer@example.com",
  });
});

test("disabled method and invalid provider subject fail closed", () => {
  assert.deepEqual(decideOAuthIdentity(baseInput({ methodEnabled: false })), {
    kind: "deny",
    reason: "method-disabled",
  });
  assert.deepEqual(decideOAuthIdentity(baseInput({ provider: "facebook" })), {
    kind: "deny",
    reason: "invalid-provider-identity",
  });
  assert.deepEqual(decideOAuthIdentity(baseInput({ providerAccountId: " " })), {
    kind: "deny",
    reason: "invalid-provider-identity",
  });
  assert.deepEqual(decideOAuthIdentity(baseInput({
    providerAccountId: "subject\nforged",
  })), {
    kind: "deny",
    reason: "invalid-provider-identity",
  });
});

test("existing identity requires an active canonical account", () => {
  assert.deepEqual(decideOAuthIdentity(baseInput({
    existingIdentity: { userId, accountStatus: "suspended" },
  })), {
    kind: "deny",
    reason: "identity-account-unavailable",
  });
  assert.deepEqual(decideOAuthIdentity(baseInput({
    existingIdentity: { userId: "bad-id", accountStatus: "active" },
  })), {
    kind: "deny",
    reason: "identity-account-unavailable",
  });
  assert.deepEqual(decideOAuthIdentity(baseInput({ existingIdentity: undefined })), {
    kind: "deny",
    reason: "identity-account-unavailable",
  });
});

test("unverified or invalid provider email cannot create an account", () => {
  assert.deepEqual(decideOAuthIdentity(baseInput({ providerEmailVerified: false })), {
    kind: "deny",
    reason: "provider-email-unverified",
  });
  assert.deepEqual(decideOAuthIdentity(baseInput({ providerEmail: "not-email" })), {
    kind: "deny",
    reason: "provider-email-invalid",
  });
});

test("existing email is never auto-linked and conflict lookup must be available", () => {
  assert.deepEqual(decideOAuthIdentity(baseInput({
    existingEmailAccountExists: true,
  })), {
    kind: "deny",
    reason: "email-account-exists",
  });
  assert.deepEqual(decideOAuthIdentity(baseInput({
    existingEmailAccountExists: undefined,
  })), {
    kind: "deny",
    reason: "email-conflict-check-unavailable",
  });
});
