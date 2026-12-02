import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { after, test } from "node:test";
import mongoose, { Types } from "mongoose";
import { connectToDatabase } from "../db";
import { AdminStepUpRateLimit } from "../models/admin-step-up-rate-limit";
import { allowAdminStepUpRequest } from "./admin-step-up-http";

const WINDOW = 300_000;
function counterKey(actor: string, action: "start" | "callback", now: number) {
  return createHash("sha256").update(JSON.stringify([
    "admin-step-up-rate-v1", actor, action, Math.floor(now / WINDOW),
  ])).digest("hex");
}

test("shared rate counters enforce limits under concurrent requests", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "MONGODB_URI required");
  const parsed = new URL(uri);
  assert.equal(parsed.protocol, "mongodb:");
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname));
  assert.equal(parsed.pathname, "/manticore_test");
  await connectToDatabase();
  await AdminStepUpRateLimit.init();
  const actor = new Types.ObjectId().toHexString();
  const other = new Types.ObjectId().toHexString();
  const now = Date.now();
  const keys = [
    counterKey(actor, "start", now), counterKey(actor, "callback", now),
    counterKey(other, "start", now), counterKey(actor, "start", now + WINDOW),
  ];
  const deps = { now: () => now };
  try {
    // Warm the unique counter before the concurrency burst. Parallel first
    // upserts may safely deny on duplicate-key races; no over-limit acceptance.
    assert.equal(await allowAdminStepUpRequest(actor, "start", deps), true);
    const starts = await Promise.all(Array.from({ length: 19 }, () =>
      allowAdminStepUpRequest(actor, "start", deps)));
    assert.equal(starts.filter(Boolean).length, 4);
    assert.equal((await AdminStepUpRateLimit.findOne({ key: keys[0] }).lean())?.count, 20);
    assert.equal(await allowAdminStepUpRequest(actor, "start", deps), false);
    assert.equal(await allowAdminStepUpRequest(actor, "callback", deps), true);
    const callbacks = await Promise.all(Array.from({ length: 19 }, () =>
      allowAdminStepUpRequest(actor, "callback", deps)));
    assert.equal(callbacks.filter(Boolean).length, 9);
    assert.equal((await AdminStepUpRateLimit.findOne({ key: keys[1] }).lean())?.count, 20);
    assert.equal(await allowAdminStepUpRequest(other, "start", deps), true);
    assert.equal(await allowAdminStepUpRequest(actor, "start", { now: () => now + WINDOW }), true);
    assert.equal((await AdminStepUpRateLimit.findOne({ key: keys[3] }).lean())?.count, 1);
  } finally {
    await AdminStepUpRateLimit.deleteMany({ key: { $in: keys } });
  }
});

after(async () => {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});
