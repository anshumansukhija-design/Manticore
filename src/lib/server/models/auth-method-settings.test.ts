import assert from "node:assert/strict";
import { test } from "node:test";
import {
  AUTH_METHOD_IDS,
  AuthMethodSettings,
} from "./auth-method-settings";

test("auth method settings provide the full reviewed catalogue disabled by default", () => {
  const settings = new AuthMethodSettings();

  assert.equal(settings.key, "primary");
  assert.equal(settings.revision, 1);
  const methods = settings.methods as Array<{
    methodId: string;
    enabled: boolean;
    position: number;
  }>;
  assert.deepEqual(
    methods.map((entry) => entry.methodId),
    [...AUTH_METHOD_IDS],
  );
  assert.ok(methods.every((entry) => entry.enabled === false));
  assert.ok(methods.every((entry) => Number.isInteger(entry.position)));
});

test("auth method settings exclude owner-removed methods", () => {
  for (const methodId of [
    "email-magic-link",
    "email-password",
    "passkey",
    "microsoft",
    "facebook",
  ]) {
    assert.ok(!AUTH_METHOD_IDS.includes(methodId as (typeof AUTH_METHOD_IDS)[number]));
  }
});

test("auth method settings reject unsupported method IDs", () => {
  const settings = new AuthMethodSettings({
    methods: [{ methodId: "unknown-provider", enabled: true, position: 0 }],
  });

  assert.match(settings.validateSync()?.message ?? "", /is not a valid enum value/);
});

test("auth method settings reject duplicate method IDs", () => {
  const settings = new AuthMethodSettings({
    methods: [
      { methodId: "google", enabled: false, position: 0 },
      { methodId: "google", enabled: true, position: 1 },
    ],
  });

  assert.match(settings.validateSync()?.message ?? "", /must be unique/);
});

test("auth method settings enforce bounded ordering and integer revision", () => {
  const badPosition = new AuthMethodSettings({
    methods: [{ methodId: "google", enabled: false, position: 101 }],
  });
  const badRevision = new AuthMethodSettings({ revision: 1.5 });

  assert.match(badPosition.validateSync()?.message ?? "", /maximum|greater than/);
  assert.match(badRevision.validateSync()?.message ?? "", /Revision must be an integer/);
});

test("auth method settings reject provider secrets and client privilege fields", () => {
  assert.throws(
    () => new AuthMethodSettings({ googleClientSecret: "not-allowed" }),
    /googleClientSecret/,
  );
  assert.throws(
    () => new AuthMethodSettings({ role: "admin" }),
    /role/,
  );
});

test("auth method settings declare a unique singleton key index", () => {
  const indexes = AuthMethodSettings.schema.indexes();
  assert.ok(indexes.some(([fields, options]) => fields.key === 1 && options.unique === true));
});
