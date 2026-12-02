import assert from "node:assert/strict";
import { test } from "node:test";
import type { ClientSession } from "mongoose";
import {
  buildStepUpConsumptionFilter,
  consumeAdminStepUpProof,
  hashStepUpProof,
  hashStepUpSession,
  STEP_UP_MAX_AGE_MS,
  type StepUpBinding,
} from "./admin-step-up-proof";

const now = new Date("2026-12-01T00:00:00Z");
const binding: StepUpBinding = {
  proof: "a".repeat(64),
  actorId: "b".repeat(24),
  sessionId: "c".repeat(64),
  action: "auth.methods.update",
  commandDigest: "d".repeat(64),
};
const session = { inTransaction: () => true } as unknown as ClientSession;

test("consumption binds hashed proof and session, actor, action, command and time", () => {
  const filter = buildStepUpConsumptionFilter(binding, now);
  assert.ok(filter);
  assert.equal(filter.proofHash, hashStepUpProof(binding.proof));
  assert.equal(filter.sessionHash, hashStepUpSession(binding.sessionId));
  assert.notEqual(filter.proofHash, binding.proof);
  assert.notEqual(filter.sessionHash, binding.sessionId);
  assert.equal(filter.actorId, binding.actorId);
  assert.equal(filter.action, binding.action);
  const revocation = buildStepUpConsumptionFilter({ ...binding, action: "account.session.revoke" }, now);
  assert.equal(revocation?.action, "account.session.revoke");
  assert.notEqual(revocation?.action, filter.action);
  assert.equal(filter.commandDigest, binding.commandDigest);
  assert.equal(filter.consumedAt, null);
  assert.equal(filter.verifiedAt.$gte.getTime(), now.getTime() - STEP_UP_MAX_AGE_MS);
  assert.equal(filter.verifiedAt.$lte, now);
  assert.equal(filter.expiresAt.$gt, now);
  assert.notEqual(hashStepUpProof(binding.proof), hashStepUpSession(binding.proof));
});

test("invalid bindings fail without consuming storage", async () => {
  for (const invalid of [
    { ...binding, proof: "invalid" },
    { ...binding, actorId: "invalid" },
    { ...binding, sessionId: "invalid" },
    { ...binding, commandDigest: "invalid" },
  ]) {
    assert.equal(await consumeAdminStepUpProof(invalid, session, {
      now: () => now,
      consume: async () => { throw new Error("Must not consume"); },
    }), false);
  }
});

test("requires an active transaction", async () => {
  const inactive = { inTransaction: () => false } as unknown as ClientSession;
  assert.equal(await consumeAdminStepUpProof(binding, inactive, {
    consume: async () => { throw new Error("Must not consume"); },
  }), false);
});

test("delegates conditional consumption in the supplied transaction and denies replay", async () => {
  let consumed = false;
  const dependencies = {
    now: () => now,
    consume: async (filter: NonNullable<ReturnType<typeof buildStepUpConsumptionFilter>>, time: Date, tx: ClientSession) => {
      assert.equal(tx, session);
      assert.equal(time, now);
      assert.equal(filter.consumedAt, null);
      if (consumed) return false;
      consumed = true;
      return true;
    },
  };
  assert.equal(await consumeAdminStepUpProof(binding, session, dependencies), true);
  assert.equal(await consumeAdminStepUpProof(binding, session, dependencies), false);
});

test("storage failures propagate rather than authorizing", async () => {
  await assert.rejects(consumeAdminStepUpProof(binding, session, {
    now: () => now,
    consume: async () => { throw new Error("Storage failed"); },
  }), /Storage failed/);
});
