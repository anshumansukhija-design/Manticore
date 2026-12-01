import assert from "node:assert/strict";
import { test } from "node:test";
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
