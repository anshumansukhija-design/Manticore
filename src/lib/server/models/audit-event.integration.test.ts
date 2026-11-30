import assert from "node:assert/strict";
import { after, test } from "node:test";
import mongoose, { Types } from "mongoose";
import { connectToDatabase } from "../db";
import { AuditEvent } from "./audit-event";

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

    event.reason = "Attempted to modify immutable audit event";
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

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});
