import assert from "node:assert/strict";
import { test } from "node:test";
import { isFirstAdminOAuthBootstrapAllowed } from "./first-admin-oauth-bootstrap-policy";

const validInput = {
  provider: "google",
  providerEmail: "Owner@Example.com",
  providerEmailVerified: true,
  configuredBootstrapEmail: "owner@example.com",
  activePlatformAdminState: "absent" as const,
};

test("allows exact normalized verified owner email only before first admin exists", () => {
  assert.equal(isFirstAdminOAuthBootstrapAllowed(validInput), true);
  assert.equal(isFirstAdminOAuthBootstrapAllowed({
    ...validInput,
    provider: "apple",
  }), true);
});

test("rejects an unverified email or mismatched configured owner", () => {
  assert.equal(isFirstAdminOAuthBootstrapAllowed({
    ...validInput,
    providerEmailVerified: false,
  }), false);
  assert.equal(isFirstAdminOAuthBootstrapAllowed({
    ...validInput,
    providerEmail: "someone-else@example.com",
  }), false);
});

test("rejects absent, malformed or unsupported bootstrap configuration", () => {
  assert.equal(isFirstAdminOAuthBootstrapAllowed({
    ...validInput,
    configuredBootstrapEmail: undefined,
  }), false);
  assert.equal(isFirstAdminOAuthBootstrapAllowed({
    ...validInput,
    configuredBootstrapEmail: "not-an-email",
  }), false);
  assert.equal(isFirstAdminOAuthBootstrapAllowed({
    ...validInput,
    provider: "facebook",
  }), false);
});

test("rejects when an admin exists or admin state is unknown", () => {
  assert.equal(isFirstAdminOAuthBootstrapAllowed({
    ...validInput,
    activePlatformAdminState: "present",
  }), false);
  assert.equal(isFirstAdminOAuthBootstrapAllowed({
    ...validInput,
    activePlatformAdminState: "unknown",
  }), false);
});
