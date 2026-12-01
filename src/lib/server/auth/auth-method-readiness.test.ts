import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { GOOGLE_ACCEPTANCE_GATES, hasVerifiedGoogleAcceptance } from "./auth-provider-acceptance";
import { AUTH_METHOD_IDS } from "../models/auth-method-settings";
import { getAuthMethodReadiness } from "./auth-method-readiness";

test("auth readiness covers only the owner-approved methods in catalogue order", () => {
  const result = getAuthMethodReadiness({});
  assert.deepEqual(result.map((item) => item.methodId), [...AUTH_METHOD_IDS]);
});

test("Google and Apple report missing environment names without exposing values", () => {
  const result = getAuthMethodReadiness({
    AUTH_SECRET: "secret-value-do-not-return",
    AUTH_URL: "https://example.test",
  });
  const google = result.find((item) => item.methodId === "google");
  const apple = result.find((item) => item.methodId === "apple");

  assert.deepEqual(google?.missingEnvironment, [
    "AUTH_GOOGLE_ID",
    "AUTH_GOOGLE_SECRET",
  ]);
  assert.deepEqual(apple?.missingEnvironment, [
    "AUTH_APPLE_ID",
    "AUTH_APPLE_SECRET",
  ]);
  assert.equal(JSON.stringify(result).includes("secret-value-do-not-return"), false);
  assert.equal(JSON.stringify(result).includes("https://example.test"), false);
});

test("OAuth credentials never substitute for verified provider acceptance", () => {
  const missing = getAuthMethodReadiness({});
  const missingGoogle = missing.find((item) => item.methodId === "google");
  const missingApple = missing.find((item) => item.methodId === "apple");

  assert.equal(missingGoogle?.integrationAvailable, true);
  assert.equal(missingGoogle?.credentialsPresent, false);
  assert.equal(missingGoogle?.canEnable, false);
  assert.deepEqual(missingGoogle?.missingEnvironment, [
    "AUTH_SECRET",
    "AUTH_URL",
    "AUTH_GOOGLE_ID",
    "AUTH_GOOGLE_SECRET",
  ]);
  assert.equal(missingApple?.integrationAvailable, true);
  assert.equal(missingApple?.canEnable, false);

  const configured = getAuthMethodReadiness({
    AUTH_SECRET: "dummy-secret",
    AUTH_URL: "https://example.test",
    AUTH_GOOGLE_ID: "dummy-google-id",
    AUTH_GOOGLE_SECRET: "dummy-google-secret",
    AUTH_APPLE_ID: "dummy-apple-id",
    AUTH_APPLE_SECRET: "dummy-apple-secret",
  });
  const google = configured.find((item) => item.methodId === "google");
  const apple = configured.find((item) => item.methodId === "apple");

  assert.equal(google?.credentialsPresent, true);
  assert.equal(google?.canEnable, false);
  assert.equal(apple?.credentialsPresent, true);
  assert.equal(apple?.canEnable, false);
  for (const method of [google, apple]) {
    assert.match(method?.blockers.join(" "), /acceptance evidence/);
  }
  assert.equal(JSON.stringify(configured).includes("dummy-secret"), false);
  assert.equal(JSON.stringify(configured).includes("https://example.test"), false);
});

test("OTP methods remain blocked until delivery adapters are implemented", () => {
  const result = getAuthMethodReadiness({
    AUTH_SECRET: "dummy-secret",
    AUTH_EMAIL_PROVIDER: "example",
    AUTH_EMAIL_API_KEY: "dummy-email-api-key",
    AUTH_EMAIL_FROM: "noreply@example.test",
    AUTH_SMS_PROVIDER: "example",
    AUTH_SMS_API_KEY: "dummy-sms-api-key",
    AUTH_SMS_FROM: "sender",
  });
  const phone = result.find((item) => item.methodId === "phone-otp");
  const email = result.find((item) => item.methodId === "email-otp");

  assert.equal(phone?.credentialsPresent, true);
  assert.equal(phone?.integrationAvailable, false);
  assert.equal(phone?.canEnable, false);
  assert.equal(phone?.integrationAvailable, false);
  assert.match(phone?.blockers.join(" "), /delivery provider\/adapter/);
  assert.equal(email?.credentialsPresent, true);
  assert.equal(email?.integrationAvailable, false);
  assert.equal(email?.canEnable, false);
  assert.equal(email?.integrationAvailable, false);
  assert.match(email?.blockers.join(" "), /delivery provider\/adapter/);
});

test("every method fails closed with missing shared authentication secret", () => {
  const result = getAuthMethodReadiness({});

  assert.ok(result.every((item) => item.missingEnvironment.includes("AUTH_SECRET")));
  assert.ok(result.every((item) => item.canEnable === false));
});


test("signed provider acceptance is bound to deployment and never itself activates a provider", () => {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const now = new Date();
  const environment = {
    AUTH_SECRET: "synthetic-secret",
    AUTH_URL: "https://example.test",
    AUTH_GOOGLE_ID: "synthetic-client",
    AUTH_GOOGLE_SECRET: "synthetic-provider-secret",
    MANTICORE_DEPLOYMENT_ID: "test-deployment",
    MANTICORE_RELEASE_SHA: "a".repeat(40),
    MANTICORE_AUTH_CONFIG_REVISION: "config-1",
    MANTICORE_AUTH_ACCEPTANCE_PUBLIC_KEY: publicKey.export({ type: "spki", format: "pem" }).toString(),
  };
  const record = {
    version: 1, provider: "google", deploymentId: environment.MANTICORE_DEPLOYMENT_ID,
    releaseSha: environment.MANTICORE_RELEASE_SHA, configRevision: environment.MANTICORE_AUTH_CONFIG_REVISION,
    origin: environment.AUTH_URL, clientIdFingerprint: createHash("sha256").update(environment.AUTH_GOOGLE_ID).digest("hex"),
    issuedAt: new Date(now.getTime() - 1000).toISOString(),
    expiresAt: new Date(now.getTime() + 600_000).toISOString(),
    gates: GOOGLE_ACCEPTANCE_GATES.map((gate) => ({
      gate, evidenceRef: "synthetic/" + gate, verifiedAt: new Date(now.getTime() - 2000).toISOString(),
    })),
  };
  function envelope(value: unknown) {
    const bytes = Buffer.from(JSON.stringify(value));
    return JSON.stringify({ payload: bytes.toString("base64url"), signature: sign(null, bytes, privateKey).toString("base64url") });
  }
  const accepted = { ...environment, MANTICORE_AUTH_GOOGLE_ACCEPTANCE: envelope(record) };
  assert.equal(hasVerifiedGoogleAcceptance(accepted, now), true);
  const readiness = getAuthMethodReadiness(accepted);
  assert.ok(readiness.every((method) => !method.canEnable));
  const google = readiness.find((method) => method.methodId === "google");
  assert.ok(google);
  assert.match(google.blockers.join(" "), /Signed acceptance evidence verified/);
  for (const secret of [environment.AUTH_SECRET, environment.AUTH_GOOGLE_SECRET, environment.AUTH_GOOGLE_ID, environment.AUTH_URL, "synthetic/", "PUBLIC KEY"]) {
    assert.equal(JSON.stringify(readiness).includes(secret), false);
  }
  for (const changed of [
    { MANTICORE_DEPLOYMENT_ID: "different" },
    { MANTICORE_RELEASE_SHA: "b".repeat(40) },
    { MANTICORE_AUTH_CONFIG_REVISION: "config-2" },
    { AUTH_URL: "https://different.test" },
    { AUTH_GOOGLE_ID: "different-client" },
    { MANTICORE_AUTH_ACCEPTANCE_PUBLIC_KEY: generateKeyPairSync("ed25519").publicKey.export({ type: "spki", format: "pem" }).toString() },
  ]) assert.equal(hasVerifiedGoogleAcceptance({ ...accepted, ...changed }, now), false);
  for (const invalid of [
    { ...record, expiresAt: now.toISOString() },
    { ...record, issuedAt: new Date(now.getTime() + 1000).toISOString() },
    { ...record, expiresAt: new Date(now.getTime() + 31 * 86400000).toISOString() },
    { ...record, gates: record.gates.slice(1) },
    { ...record, gates: [record.gates[1], ...record.gates.slice(1)] },
    { ...record, gates: record.gates.map((gate) => ({ ...gate, verifiedAt: now.toISOString() })) },
    { ...record, extra: true },
  ]) assert.equal(hasVerifiedGoogleAcceptance({ ...environment, MANTICORE_AUTH_GOOGLE_ACCEPTANCE: envelope(invalid) }, now), false);
  const original = JSON.parse(accepted.MANTICORE_AUTH_GOOGLE_ACCEPTANCE);
  const modified = { ...original, payload: Buffer.from(JSON.stringify({ ...record, expiresAt: new Date(now.getTime() + 1200000).toISOString() })).toString("base64url") };
  assert.equal(hasVerifiedGoogleAcceptance({ ...environment, MANTICORE_AUTH_GOOGLE_ACCEPTANCE: JSON.stringify(modified) }, now), false);
});
