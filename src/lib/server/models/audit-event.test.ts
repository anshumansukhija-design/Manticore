import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose, { Types } from "mongoose";
import { AuditEvent } from "./audit-event";

function hasValidationErrorAt(error: unknown, path: string): boolean {
  return error instanceof mongoose.Error.ValidationError && path in error.errors;
}

function eventInput(overrides: Record<string, unknown> = {}) {
  return {
    actorType: "user",
    actorUserId: new Types.ObjectId(),
    action: "admin.auth-methods.updated",
    targetType: "auth_method_settings",
    targetId: "primary",
    outcome: "success",
    reason: "Owner-approved authentication policy update",
    changedFields: ["methods.google.enabled"],
    ...overrides,
  };
}

test("AuditEvent accepts a bounded user event and declares timestamp fields", async () => {
  const event = new AuditEvent(eventInput());
  await event.validate();

  assert.equal(event.actorUserId instanceof Types.ObjectId, true);
  assert.equal(event.action, "admin.auth-methods.updated");
  assert.equal(event.outcome, "success");
  assert.ok(AuditEvent.schema.path("createdAt"));
  assert.ok(AuditEvent.schema.path("updatedAt"));
});

test("AuditEvent requires a user actor and prevents system impersonation", async () => {
  const missingActor = new AuditEvent(eventInput({ actorUserId: null }));
  await assert.rejects(missingActor.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "actorUserId"),
  );

  const systemWithUser = new AuditEvent(
    eventInput({ actorType: "system", actorUserId: new Types.ObjectId() }),
  );
  await assert.rejects(systemWithUser.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "actorUserId"),
  );

  const systemEvent = new AuditEvent(
    eventInput({ actorType: "system", actorUserId: null }),
  );
  await systemEvent.validate();
});

test("AuditEvent validates action, target, outcome and correlation identifiers", async () => {
  const invalidAction = new AuditEvent(eventInput({ action: "Admin Update" }));
  const invalidTarget = new AuditEvent(eventInput({ targetType: "../user" }));
  const invalidOutcome = new AuditEvent(eventInput({ outcome: "approved" }));
  const invalidRequest = new AuditEvent(eventInput({ requestId: "request id with spaces" }));

  await assert.rejects(invalidAction.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "action"),
  );
  await assert.rejects(invalidTarget.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "targetType"),
  );
  await assert.rejects(invalidOutcome.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "outcome"),
  );
  await assert.rejects(invalidRequest.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "requestId"),
  );
});

test("AuditEvent requires scope type and ID together", async () => {
  const missingScopeId = new AuditEvent(eventInput({ scopeType: "shop" }));
  const missingScopeType = new AuditEvent(eventInput({ scopeId: "shop-123" }));

  await assert.rejects(missingScopeId.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "scopeId"),
  );
  await assert.rejects(missingScopeType.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "scopeId"),
  );
});

test("AuditEvent limits reason and changed field metadata", async () => {
  const shortReason = new AuditEvent(eventInput({ reason: "no" }));
  const duplicateFields = new AuditEvent(
    eventInput({ changedFields: ["status", "status"] }),
  );
  const tooManyFields = new AuditEvent(
    eventInput({ changedFields: Array.from({ length: 41 }, (_, i) => `field${i}`) }),
  );

  await assert.rejects(shortReason.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "reason"),
  );
  await assert.rejects(duplicateFields.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "changedFields"),
  );
  await assert.rejects(tooManyFields.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "changedFields"),
  );
});

test("AuditEvent strict schema rejects secret, PII and privilege payloads", () => {
  for (const field of [
    "password",
    "accessToken",
    "otp",
    "cardNumber",
    "documentContent",
    "ipAddress",
    "userAgent",
    "role",
    "grants",
    "before",
    "after",
  ]) {
    assert.throws(
      () => new AuditEvent(eventInput({ [field]: "not-allowed" })),
      new RegExp(field),
    );
  }
});

test("AuditEvent immutable core fields and lookup indexes are declared", () => {
  for (const path of [
    "actorType",
    "actorUserId",
    "action",
    "targetType",
    "targetId",
    "scopeType",
    "scopeId",
    "outcome",
    "reason",
    "requestId",
    "changedFields",
  ]) {
    assert.equal(AuditEvent.schema.path(path).options.immutable, true, path);
  }

  const indexes = AuditEvent.schema.indexes();
  assert.ok(indexes.some(([keys]) => keys.actorUserId === 1 && keys.createdAt === -1));
  assert.ok(indexes.some(([keys]) => keys.targetType === 1 && keys.targetId === 1));
  assert.ok(indexes.some(([keys]) => keys.action === 1 && keys.createdAt === -1));
});


test("authentication settings audit versions validate consecutive revisions and complete method catalogues", async () => {
  const { AUTH_METHOD_IDS } = await import("./auth-method-settings");
  const methods = AUTH_METHOD_IDS.map((methodId, position) => ({ methodId, enabled: false, position }));
  const data = {
    actorType: "user", actorUserId: "a".repeat(24), action: "auth.methods.updated",
    targetType: "auth_method_settings", targetId: "primary", outcome: "success",
    reason: "Authentication settings review",
    authSettingsTransition: { before: { revision: 1, methods }, after: { revision: 2, methods } },
  };
  await new AuditEvent(data).validate();
  for (const invalid of [
    { ...data, outcome: "failure" },
    { ...data, action: "auth.other.changed" },
    { ...data, authSettingsTransition: { ...data.authSettingsTransition, after: { revision: 3, methods } } },
    { ...data, authSettingsTransition: { ...data.authSettingsTransition, after: { revision: 2, methods: methods.slice(1) } } },
    { ...data, authSettingsTransition: { ...data.authSettingsTransition, after: { revision: 2, methods: methods.map((entry) => ({ ...entry, position: 1 })) } } },
  ]) await assert.rejects(new AuditEvent(invalid).validate());
  const index = AuditEvent.schema.indexes().find(([keys]) => keys["authSettingsTransition.after.revision"] === 1);
  assert.equal(index?.[1].unique, true);
});


test("initial authentication settings history requires system attribution and canonical owner scope", async () => {
  const { AUTH_METHOD_IDS } = await import("./auth-method-settings");
  const methods = AUTH_METHOD_IDS.map((methodId, position) => ({ methodId, enabled: false, position }));
  const event = eventInput({
    actorType: "system", actorUserId: null, action: "auth.methods.bootstrapped",
    scopeType: "bootstrap_owner", scopeId: "a".repeat(24),
    authSettingsTransition: { before: { revision: 1, methods }, after: {
      revision: 2, methods: methods.map((entry) => ({ ...entry, enabled: entry.methodId === "google" })),
    } },
  });
  await new AuditEvent(event).validate();
  for (const invalid of [
    { ...event, actorType: "user", actorUserId: new Types.ObjectId() },
    { ...event, scopeId: "invalid" },
    { ...event, authSettingsTransition: undefined },
    { ...event, targetId: "other" },
  ]) await assert.rejects(new AuditEvent(invalid).validate());
});


test("rollback audit metadata requires an older revision and a successful user update", async () => {
  const { AUTH_METHOD_IDS } = await import("./auth-method-settings");
  const methods = AUTH_METHOD_IDS.map((methodId, position) => ({ methodId, enabled: false, position }));
  const entry = eventInput({ action: "auth.methods.updated", restoredFromRevision: 1,
    authSettingsTransition: { before: { revision: 3, methods }, after: { revision: 4, methods } },
  });
  await new AuditEvent(entry).validate();
  for (const invalid of [
    { ...entry, restoredFromRevision: 3 },
    { ...entry, restoredFromRevision: 0 },
    { ...entry, authSettingsTransition: undefined },
    { ...entry, outcome: "denied" },
  ]) await assert.rejects(new AuditEvent(invalid).validate());
});


test("seller feedback audit history accepts only attributed controlled information requests", async () => {
  const valid = eventInput({
    action: "seller.application.information_requested",
    targetType: "seller_application",
    targetId: new Types.ObjectId().toHexString(),
    reason: "Business name requires correction",
    sellerFeedbackCodes: ["businessNameCorrection"],
  });

  await new AuditEvent(valid).validate();

  for (const overrides of [
    { sellerFeedbackCodes: [] },
    { sellerFeedbackCodes: ["unknown"] },
    {
      sellerFeedbackCodes: [
        "businessNameCorrection",
        "businessNameCorrection",
      ],
    },
    { action: "seller.application.rejected" },
    { outcome: "failure" },
    { targetType: "shop" },
  ]) {
    await assert.rejects(
      new AuditEvent({ ...valid, ...overrides }).validate(),
      (error: unknown) =>
        hasValidationErrorAt(error, "sellerFeedbackCodes"),
    );
  }
});
