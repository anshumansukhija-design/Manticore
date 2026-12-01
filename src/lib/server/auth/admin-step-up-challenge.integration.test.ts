import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { after, test } from "node:test";
import mongoose, { Types } from "mongoose";
import { connectToDatabase } from "../db";
import { registerSessionAuthority, revokeSessionAuthority } from "./session-authority";
import { SessionAuthority } from "../models/session-authority";
import { AuditEvent } from "../models/audit-event";
import { UserAccount } from "../models/user-account";
import { AccessGrant } from "../models/access-grant";
import { AuthIdentity } from "../models/auth-identity";
import { AdminStepUpChallenge } from "../models/admin-step-up-challenge";
import { AdminStepUpProof } from "../models/admin-step-up-proof";
import { createAdminStepUpChallenge, completeAdminStepUpChallenge, type ValidatedProviderCallback } from "./admin-step-up-challenge";
import { consumeAdminStepUpProof, hashStepUpProof, hashStepUpSession } from "./admin-step-up-proof";

const random = () => randomBytes(32).toString("hex");

test("challenge lifecycle issues exactly one proof for a fresh linked admin callback", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri);
  const parsed = new URL(uri);
  assert.equal(parsed.protocol, "mongodb:");
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname));
  assert.equal(parsed.pathname, "/manticore_test");
  await connectToDatabase();
  await Promise.all([UserAccount.init(), AccessGrant.init(), AuthIdentity.init(),
    AdminStepUpChallenge.init(), AdminStepUpProof.init()]);

  const actorId = new Types.ObjectId();
  const id = actorId.toHexString();
  const subject = "test-" + random();
  const context = { actorId: id, sessionId: random(), provider: "google" as const, commandDigest: random() };
  try {
    await UserAccount.create({ _id: actorId, email: id + "@example.test", emailVerified: new Date(), status: "active" });
    await SessionAuthority.init();
    assert.equal(await mongoose.connection.transaction(session => registerSessionAuthority(
      id, context.sessionId, new Date(Date.now() + 300_000), session,
    )), true);
    await AuthIdentity.create({ userId: actorId, provider: "google", providerAccountId: subject });
    assert.equal(await createAdminStepUpChallenge(context), null);
    const grant = await AccessGrant.create({ userId: actorId, role: "admin", scopeId: null, grantedBy: actorId });
    assert.equal(await createAdminStepUpChallenge({ ...context, provider: "apple" }), null);
    const challenge = await createAdminStepUpChallenge(context);
    assert.ok(challenge);
    const stored = await AdminStepUpChallenge.findOne({ actorId }).lean();
    assert.ok(stored);
    assert.notEqual(stored.stateHash, challenge.state);
    assert.notEqual(stored.nonceHash, challenge.nonce);
    assert.equal(stored.sessionHash, hashStepUpSession(context.sessionId));
    assert.equal(stored.commandDigest, context.commandDigest);

    // OIDC auth_time has second precision. Advance to the next second rather
    // than inventing a provider authentication timestamp in the future.
    const earliest = Math.ceil(stored.issuedAt.getTime() / 1000) * 1000;
    const remaining = earliest - Date.now();
    if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining + 10));
    const callback: ValidatedProviderCallback = {
      actorId: id, sessionId: context.sessionId, provider: "google",
      ...challenge, subject, authTime: Math.floor(Date.now() / 1000),
    };
    for (const mismatch of [
      { ...callback, actorId: new Types.ObjectId().toHexString() },
      { ...callback, sessionId: random() },
      { ...callback, provider: "apple" as const },
      { ...callback, subject: subject + "-other" },
      { ...callback, state: random() },
      { ...callback, nonce: random() },
      { ...callback, authTime: Math.floor(stored.issuedAt.getTime() / 1000) - 1 },
    ]) assert.equal(await completeAdminStepUpChallenge(mismatch), null);

    await AccessGrant.updateOne({ _id: grant._id }, {
      $set: { status: "revoked", revokedBy: actorId, revokedAt: new Date() },
    });
    assert.equal(await completeAdminStepUpChallenge(callback), null);
    assert.equal(await AdminStepUpProof.countDocuments({ actorId }), 0);
    assert.equal((await AdminStepUpChallenge.findOne({ actorId }).lean())?.consumedAt, null);
    await AccessGrant.create({ userId: actorId, role: "admin", scopeId: null, grantedBy: actorId });

    const results = await Promise.all([
      completeAdminStepUpChallenge(callback), completeAdminStepUpChallenge(callback),
    ]);
    assert.equal(results.filter(Boolean).length, 1);
    const issued = results.find((item) => item !== null);
    assert.ok(issued);
    assert.equal(await completeAdminStepUpChallenge(callback), null);
    assert.equal(await AdminStepUpProof.countDocuments({ actorId }), 1);
    const proof = await AdminStepUpProof.findOne({ actorId }).lean();
    assert.ok(proof);
    assert.equal(proof.proofHash, hashStepUpProof(issued.proof));
    assert.notEqual(proof.proofHash, issued.proof);
    assert.equal(proof.commandDigest, context.commandDigest);
    assert.ok((await AdminStepUpChallenge.findOne({ actorId }).lean())?.consumedAt instanceof Date);
    const session = await mongoose.startSession();
    try {
      const binding = {
        actorId: id, sessionId: context.sessionId, proof: issued.proof,
        action: "auth.methods.update" as const, commandDigest: context.commandDigest,
      };
      assert.equal(await session.withTransaction(() => consumeAdminStepUpProof(binding, session)), true);
      assert.equal(await session.withTransaction(() => consumeAdminStepUpProof(binding, session)), false);
    } finally {
      await session.endSession();
    }
    const pending = await createAdminStepUpChallenge(context);
    assert.ok(pending);
    const pendingRecord = await AdminStepUpChallenge.findOne({ actorId, consumedAt: null }).orFail();
    const nextSecond = Math.ceil(pendingRecord.issuedAt.getTime() / 1000) * 1000;
    const remainingPending = nextSecond - Date.now();
    if (remainingPending > 0) await new Promise(resolve => setTimeout(resolve, remainingPending + 10));
    assert.equal(await mongoose.connection.transaction(tx => revokeSessionAuthority(
      id, context.sessionId, { kind: "system", purpose: "credential_change" }, tx,
    )), true);
    assert.equal(await createAdminStepUpChallenge(context), null);
    assert.equal(await completeAdminStepUpChallenge({
      ...callback, ...pending, authTime: Math.floor(Date.now() / 1000),
    }), null);
    assert.equal((await AdminStepUpChallenge.findById(pendingRecord._id))?.consumedAt, null);
    assert.equal(await AdminStepUpProof.countDocuments({ actorId }), 1);
  } finally {
    await AdminStepUpProof.deleteMany({ actorId });
    await AdminStepUpChallenge.deleteMany({ actorId });
    await AuthIdentity.deleteMany({ userId: actorId });
    await AccessGrant.deleteMany({ userId: actorId });
    await SessionAuthority.deleteMany({ userId: actorId });
    await AuditEvent.collection.deleteMany({ targetType: "session_authority", scopeId: id });
    await UserAccount.deleteOne({ _id: actorId });
  }
});

after(async () => {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});
