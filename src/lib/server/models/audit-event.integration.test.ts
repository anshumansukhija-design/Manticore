import assert from "node:assert/strict";
import { after, test } from "node:test";
import mongoose, { Types } from "mongoose";
import { connectToDatabase } from "../db";
import { AuditEvent } from "./audit-event";
import { writeAuditEvent } from "../services/audit-event";

function assertSafeTestDatabase(uri: string): void {
  let parsed: URL;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("Integration test requires a valid MongoDB URI");
  }

  if (
    parsed.protocol !== "mongodb:" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) ||
    parsed.pathname !== "/manticore_test"
  ) {
    throw new Error(
      "Integration test is restricted to a loopback MongoDB host and the manticore_test database",
    );
  }
}

test("AuditEvent permits insert but rejects normal Mongoose mutation and deletion", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "MONGODB_URI must be set for the integration test");
  assertSafeTestDatabase(uri);
  await connectToDatabase();

  const suffix = new Types.ObjectId().toHexString();
  let eventId: Types.ObjectId | undefined;
  const reason = "Integration test event for append-only guard";

  try {
    await AuditEvent.init();
    const event = await AuditEvent.create({
      actorType: "system",
      actorUserId: null,
      action: "test.audit-event.created",
      targetType: "audit_event",
      targetId: suffix,
      outcome: "success",
      reason,
      requestId: "audit-test-" + suffix,
      changedFields: ["status"],
    });
    eventId = event._id;

    await assert.rejects(
      AuditEvent.updateOne({ _id: eventId }, { $set: { outcome: "failure" } }).exec(),
      /append-only/,
    );
    await assert.rejects(
      AuditEvent.deleteOne({ _id: eventId }).exec(),
      /append-only/,
    );
    await assert.rejects(
      AuditEvent.bulkWrite([
        {
          updateOne: {
            filter: { _id: eventId },
            update: { $set: { outcome: "failure" } },
          },
        },
      ]),
      /append-only/,
    );

    await assert.rejects(event.save(), /append-only/);
    await assert.rejects(event.deleteOne(), /append-only/);

    const persisted = await AuditEvent.findById(eventId).lean();
    assert.equal(persisted?.outcome, "success");
    assert.equal(persisted?.reason, reason);
  } finally {
    if (eventId) {
      await AuditEvent.collection.deleteOne({ _id: eventId });
    }
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
});


test("audit append service validates strict input and persists only allowed fields", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "MONGODB_URI must be set for the integration test");
  assertSafeTestDatabase(uri);

  const suffix = new Types.ObjectId().toHexString();
  let eventId: Types.ObjectId | undefined;

  try {
    const id = await writeAuditEvent({
      actorType: "system",
      actorUserId: null,
      action: "test.audit-writer.created",
      targetType: "audit_event",
      targetId: suffix,
      outcome: "success",
      reason: "Integration test for audit append service",
      requestId: "audit-writer-" + suffix,
      changedFields: ["status"],
    });
    eventId = new Types.ObjectId(id);

    const persisted = await AuditEvent.findById(eventId).lean();
    assert.ok(persisted);
    assert.equal(persisted.action, "test.audit-writer.created");
    assert.equal(persisted.actorType, "system");
    assert.equal(persisted.actorUserId, null);
    assert.equal(persisted.targetId, suffix);
    assert.equal(persisted.outcome, "success");
    assert.deepEqual(persisted.changedFields, ["status"]);
    assert.equal("accessToken" in persisted, false);

    await assert.rejects(
      writeAuditEvent({
        actorType: "system",
        actorUserId: null,
        action: "test.audit-writer.invalid",
        targetType: "audit_event",
        outcome: "success",
        accessToken: "must-not-be-stored",
      }),
      /accessToken|Unrecognized key/,
    );
    await assert.rejects(
      writeAuditEvent({
        actorType: "user",
        actorUserId: null,
        action: "test.audit-writer.invalid",
        targetType: "audit_event",
        outcome: "success",
      }),
      /actorUserId/,
    );
  } finally {
    if (eventId) {
      await AuditEvent.collection.deleteOne({ _id: eventId });
    }
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
});

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});
