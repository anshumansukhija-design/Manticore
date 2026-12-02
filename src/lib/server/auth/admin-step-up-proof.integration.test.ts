import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { after, test } from "node:test";
import mongoose, { Types, type ClientSession } from "mongoose";
import { connectToDatabase } from "../db";
import { AdminStepUpProof } from "../models/admin-step-up-proof";
import {
  consumeAdminStepUpProof,
  hashStepUpProof,
  hashStepUpSession,
  STEP_UP_MAX_AGE_MS,
  type StepUpBinding,
} from "./admin-step-up-proof";

function randomHex(): string {
  return randomBytes(32).toString("hex");
}

function assertSafeDatabase(): void {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "Integration test requires MONGODB_URI");
  const parsed = new URL(uri);
  assert.equal(parsed.protocol, "mongodb:");
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname));
  assert.equal(parsed.pathname, "/manticore_test");
}

async function transaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T> {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(() => work(session));
  } finally {
    await session.endSession();
  }
}

test("step-up proofs reject mismatches, stale verification, expiry and concurrent replay, and roll back", async () => {
  assertSafeDatabase();
  await connectToDatabase();
  await AdminStepUpProof.init();
  const actorId = new Types.ObjectId();
  const now = new Date();
  const sessionId = randomHex();
  const commandDigest = randomHex();

  async function fixture(verifiedAt: Date, expiresAt: Date): Promise<StepUpBinding> {
    const binding: StepUpBinding = {
      proof: randomHex(),
      actorId: actorId.toHexString(),
      sessionId,
      action: "auth.methods.update",
      commandDigest,
    };
    await AdminStepUpProof.create({
      proofHash: hashStepUpProof(binding.proof),
      actorId,
      sessionHash: hashStepUpSession(sessionId),
      action: binding.action,
      commandDigest,
      verifiedAt,
      expiresAt,
    });
    return binding;
  }

  function consume(binding: StepUpBinding): Promise<boolean> {
    return transaction((session) => consumeAdminStepUpProof(binding, session, { now: () => now }));
  }

  try {
    const validUntil = new Date(now.getTime() + 60_000);
    const binding = await fixture(now, validUntil);
    for (const mismatch of [
      { ...binding, actorId: new Types.ObjectId().toHexString() },
      { ...binding, sessionId: randomHex() },
      { ...binding, commandDigest: randomHex() },
      { ...binding, proof: randomHex() },
    ]) {
      assert.equal(await consume(mismatch), false);
    }

    const stale = await fixture(new Date(now.getTime() - STEP_UP_MAX_AGE_MS - 1), validUntil);
    assert.equal(await consume(stale), false);
    const future = await fixture(new Date(now.getTime() + 1), validUntil);
    assert.equal(await consume(future), false);

    // Keep the record alive in real time so TTL cleanup cannot explain denial.
    const expired = await fixture(now, validUntil);
    const afterExpiry = new Date(validUntil.getTime() + 1);
    assert.equal(await transaction((session) => consumeAdminStepUpProof(
      expired, session, { now: () => afterExpiry },
    )), false);
    assert.ok(await AdminStepUpProof.exists({ proofHash: hashStepUpProof(expired.proof) }));

    await assert.rejects(transaction(async (session) => {
      assert.equal(await consumeAdminStepUpProof(binding, session, { now: () => now }), true);
      throw new Error("Injected transaction abort");
    }), /Injected transaction abort/);

    const rolledBack = await AdminStepUpProof.findOne({ proofHash: hashStepUpProof(binding.proof) }).lean();
    assert.equal(rolledBack?.consumedAt, null);

    const results = await Promise.all([consume(binding), consume(binding)]);
    assert.equal(results.filter(Boolean).length, 1);
    assert.equal(await consume(binding), false);
    const persisted = await AdminStepUpProof.findOne({ proofHash: hashStepUpProof(binding.proof) }).lean();
    assert.ok(persisted?.consumedAt instanceof Date);
  } finally {
    await AdminStepUpProof.deleteMany({ actorId });
  }
});

after(async () => {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});
