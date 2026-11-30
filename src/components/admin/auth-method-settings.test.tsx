import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAuthMethodPatchPayload,
  getAuthMethodErrorMessage,
  isValidChangeReason,
} from "./auth-method-settings";

const methods = [
  {
    methodId: "apple" as const,
    enabled: false,
    position: 3,
    readiness: {
      methodId: "apple" as const,
      credentialsPresent: false,
      missingEnvironment: ["AUTH_APPLE_ID"],
      integrationAvailable: true,
      canEnable: false,
      blockers: [],
    },
  },
  {
    methodId: "phone-otp" as const,
    enabled: false,
    position: 1,
    readiness: {
      methodId: "phone-otp" as const,
      credentialsPresent: false,
      missingEnvironment: ["AUTH_SMS_API_KEY"],
      integrationAvailable: false,
      canEnable: false,
      blockers: ["Phone OTP adapter is unavailable."],
    },
  },
  {
    methodId: "google" as const,
    enabled: false,
    position: 0,
    readiness: {
      methodId: "google" as const,
      credentialsPresent: false,
      missingEnvironment: ["AUTH_GOOGLE_ID"],
      integrationAvailable: true,
      canEnable: false,
      blockers: [],
    },
  },
  {
    methodId: "email-otp" as const,
    enabled: false,
    position: 2,
    readiness: {
      methodId: "email-otp" as const,
      credentialsPresent: false,
      missingEnvironment: ["AUTH_EMAIL_API_KEY"],
      integrationAvailable: false,
      canEnable: false,
      blockers: ["Email OTP verification is unavailable."],
    },
  },
];

test("change reason must contain 8–500 non-whitespace characters", () => {
  assert.equal(isValidChangeReason(""), false);
  assert.equal(isValidChangeReason("       "), false);
  assert.equal(isValidChangeReason("1234567"), false);
  assert.equal(isValidChangeReason("  12345678  "), true);
  assert.equal(isValidChangeReason("x".repeat(500)), true);
  assert.equal(isValidChangeReason("x".repeat(501)), false);
});

test("PATCH payload is ordered and contains only the strict API request fields", () => {
  const payload = buildAuthMethodPatchPayload(9, methods, "  Planned security review  ");

  assert.deepEqual(payload, {
    expectedRevision: 9,
    methods: [
      { methodId: "google", enabled: false, position: 0 },
      { methodId: "phone-otp", enabled: false, position: 1 },
      { methodId: "email-otp", enabled: false, position: 2 },
      { methodId: "apple", enabled: false, position: 3 },
    ],
    changeReason: "Planned security review",
  });
  assert.equal("readiness" in payload.methods[0], false);
  assert.equal("role" in payload, false);
});

test("PATCH payload preserves enabled flags and the current order", () => {
  const changed = methods.map((entry) => entry.methodId === "google"
    ? { ...entry, enabled: true, position: 2 }
    : entry.methodId === "apple"
      ? { ...entry, position: 0 }
      : entry);

  const payload = buildAuthMethodPatchPayload(4, changed, "Approved provider rollout");
  assert.deepEqual(payload.methods.map((entry) => [entry.methodId, entry.enabled, entry.position]), [
    ["apple", false, 0],
    ["phone-otp", false, 1],
    ["google", true, 2],
    ["email-otp", false, 2],
  ]);
});

test("HTTP errors map to safe, actionable admin messages", () => {
  assert.match(getAuthMethodErrorMessage(401), /session has expired/i);
  assert.match(getAuthMethodErrorMessage(403), /permission/i);
  assert.match(getAuthMethodErrorMessage(409), /reloaded/i);
  assert.match(getAuthMethodErrorMessage(503), /temporarily unavailable/i);
  assert.equal(getAuthMethodErrorMessage(400, "Invalid method order"), "Invalid method order");
  assert.match(getAuthMethodErrorMessage(500), /could not be completed/i);
});
