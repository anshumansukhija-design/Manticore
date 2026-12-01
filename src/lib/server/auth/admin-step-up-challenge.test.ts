import assert from "node:assert/strict";
import { test } from "node:test";
import { buildChallengeConsumptionFilter, type ValidatedProviderCallback } from "./admin-step-up-challenge";
import { STEP_UP_MAX_AGE_MS, hashStepUpSession } from "./admin-step-up-proof";

const now = new Date("2026-12-01T00:05:00Z");
const input: ValidatedProviderCallback = {
  actorId: "a".repeat(24),
  sessionId: "b".repeat(64),
  provider: "google",
  state: "c".repeat(64),
  nonce: "d".repeat(64),
  subject: "CaseSensitiveSubject",
  authTime: now.getTime() / 1000 - 1,
};

test("challenge consumption binds actor, session, provider, subject, state, nonce and freshness", () => {
  const filter = buildChallengeConsumptionFilter(input, now);
  assert.ok(filter);
  assert.equal(filter.actorId, input.actorId);
  assert.equal(filter.sessionHash, hashStepUpSession(input.sessionId));
  assert.equal(filter.provider, input.provider);
  assert.equal(filter.subject, input.subject);
  assert.notEqual(filter.stateHash, input.state);
  assert.notEqual(filter.nonceHash, input.nonce);
  assert.equal(filter.consumedAt, null);
  assert.equal(filter.issuedAt.$lte.getTime(), input.authTime * 1000);
  assert.equal(filter.expiresAt.$gt, now);
  assert.notEqual(filter.stateHash, buildChallengeConsumptionFilter({ ...input, state: "e".repeat(64) }, now)?.stateHash);
  assert.notEqual(filter.nonceHash, buildChallengeConsumptionFilter({ ...input, nonce: "e".repeat(64) }, now)?.nonceHash);
});

test("rejects missing, stale, future and malformed provider authentication times", () => {
  for (const authTime of [
    undefined, NaN, Infinity, -1, input.authTime + 0.1,
    (now.getTime() - STEP_UP_MAX_AGE_MS) / 1000,
    now.getTime() / 1000 + 1,
  ]) {
    assert.equal(buildChallengeConsumptionFilter({ ...input, authTime } as ValidatedProviderCallback, now), null);
  }
});

test("rejects malformed bindings without building a query", () => {
  for (const invalid of [
    { ...input, actorId: "invalid" }, { ...input, sessionId: "invalid" },
    { ...input, state: "" }, { ...input, nonce: "" },
    { ...input, subject: " padded " }, { ...input, subject: "" },
    { ...input, provider: "unknown" },
  ]) {
    assert.equal(buildChallengeConsumptionFilter(invalid as ValidatedProviderCallback, now), null);
  }
});
