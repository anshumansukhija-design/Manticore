import assert from "node:assert/strict";
import { test } from "node:test";
import { AUTH_METHOD_IDS } from "../models/auth-method-settings";
import type { AuthMethodReadiness } from "./auth-method-readiness";
import {
  buildAuthMethodSettingsCommand,
  type AuthMethodSettingsEntry,
} from "./auth-method-settings-command";
import type { TrustedAccessGrant } from "./authorization-policy";

const adminId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const adminGrant: TrustedAccessGrant = {
  userId: adminId,
  role: "admin",
  status: "active",
  scopeId: null,
};

const allReady: AuthMethodReadiness[] = AUTH_METHOD_IDS.map((methodId) => ({
  methodId,
  credentialsPresent: true,
  missingEnvironment: [],
  integrationAvailable: true,
  canEnable: true,
  blockers: [],
}));

const defaultMethods: AuthMethodSettingsEntry[] = AUTH_METHOD_IDS.map(
  (methodId, position) => ({
    methodId,
    enabled: false,
    position,
  }),
);

function baseInput(
  overrides: Partial<Parameters<typeof buildAuthMethodSettingsCommand>[0]> = {},
) {
  return {
    accountStatus: "active",
    adminUserId: adminId,
    grants: [adminGrant],
    currentRevision: 3,
    expectedRevision: 3,
    methods: defaultMethods,
    readiness: allReady,
    changeReason: "Update available sign-in methods",
    ...overrides,
  };
}

test("builds narrow revision-checked command for a complete disabled catalogue", () => {
  const command = buildAuthMethodSettingsCommand(baseInput());

  assert.ok(command);
  assert.equal(command.expectedRevision, 3);
  assert.deepEqual(command.update.$set, {
    methods: defaultMethods,
    revision: 4,
    updatedBy: adminId,
    changeReason: "Update available sign-in methods",
  });
});

test("normalizes method order and accepts enablement only with trusted ready state", () => {
  const methods = [
    { methodId: "apple", enabled: true, position: 0 },
    { methodId: "google", enabled: false, position: 1 },
    { methodId: "email-otp", enabled: false, position: 2 },
    { methodId: "phone-otp", enabled: false, position: 3 },
  ];
  const command = buildAuthMethodSettingsCommand(baseInput({ methods }));

  assert.ok(command);
  assert.equal(command.update.$set.methods[0]?.methodId, "apple");
  assert.equal(command.update.$set.methods[0]?.enabled, true);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({
    methods,
    readiness: allReady.map((item) =>
      item.methodId === "apple" ? { ...item, canEnable: false } : item,
    ),
  })), null);
});

test("requires active account and exact active platform admin grant", () => {
  assert.equal(buildAuthMethodSettingsCommand(baseInput({ accountStatus: "suspended" })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({ grants: [] })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({
    grants: [{ ...adminGrant, status: "revoked" }],
  })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({
    grants: [{ ...adminGrant, role: "support" }],
  })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({
    grants: [{ ...adminGrant, userId: "bbbbbbbbbbbbbbbbbbbbbbbb" }],
  })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({ adminUserId: "bad-id" })), null);
});

test("rejects stale, invalid and overflowing revisions", () => {
  assert.equal(buildAuthMethodSettingsCommand(baseInput({ expectedRevision: 2 })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({ currentRevision: 0 })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({
    currentRevision: Number.MAX_SAFE_INTEGER,
    expectedRevision: Number.MAX_SAFE_INTEGER,
  })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({ expectedRevision: 3.5 })), null);
});

test("rejects incomplete, duplicate, unsupported and extra-field method entries", () => {
  assert.equal(buildAuthMethodSettingsCommand(baseInput({ methods: defaultMethods.slice(1) })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({
    methods: defaultMethods.map((item, index) =>
      index === 3 ? { ...item, methodId: "google" } : item,
    ),
  })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({
    methods: defaultMethods.map((item, index) =>
      index === 3 ? { ...item, methodId: "unknown" } : item,
    ),
  })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({
    methods: defaultMethods.map((item, index) =>
      index === 3 ? { ...item, position: 2 } : item,
    ),
  })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({
    methods: defaultMethods.map((item, index) =>
      index === 0 ? { ...item, admin: true } : item,
    ),
  })), null);
});

test("rejects invalid reason, malformed readiness and enablement without full readiness", () => {
  assert.equal(buildAuthMethodSettingsCommand(baseInput({ changeReason: "   " })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({ changeReason: "x".repeat(501) })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({ readiness: null })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({
    methods: defaultMethods.map((item, index) =>
      index === 0 ? { ...item, enabled: true } : item,
    ),
    readiness: allReady.map((item) =>
      item.methodId === "google" ? { ...item, missingEnvironment: ["AUTH_SECRET"] } : item,
    ),
  })), null);
});

test("rejects duplicate or internally inconsistent readiness entries", () => {
  assert.equal(buildAuthMethodSettingsCommand(baseInput({
    readiness: [...allReady.slice(0, 3), allReady[0]!],
  })), null);
  assert.equal(buildAuthMethodSettingsCommand(baseInput({
    readiness: allReady.map((item) =>
      item.methodId === "google"
        ? { ...item, canEnable: true, integrationAvailable: false }
        : item,
    ),
  })), null);
});
