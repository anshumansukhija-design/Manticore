import assert from "node:assert/strict";
import { test } from "node:test";
import { beginGoogleAdminStepUp, finishGoogleAdminStepUp, sealGoogleStepUpAttempt, openGoogleStepUpAttempt } from "./google-step-up-flow";
import { AUTH_METHOD_IDS } from "../models/auth-method-settings";

const actorId = "a".repeat(24);
const sessionId = "b".repeat(64);
const attempt = {
  actorId, sessionId, state: "c".repeat(64), nonce: "d".repeat(64),
  verifier: "e".repeat(64), clientId: "synthetic-client", redirectUri: "https://example.test/callback",
};
const config = { clientId: attempt.clientId, redirectUri: attempt.redirectUri, clientSecret: "synthetic-secret", secret: "s".repeat(64) };
const admin = {
  account: { id: actorId, email: "admin@example.test", status: "active" as const,
    grants: [{ userId: actorId, role: "admin" as const, status: "active" as const, scopeId: null }] },
  sessionId,
};

test("encrypted attempt round trips, rejects tampering, wrong key and expiry", async () => {
  const now = new Date("2026-12-01T00:00:00Z");
  const sealed = await sealGoogleStepUpAttempt(attempt, config.secret, now);
  assert.equal(sealed.includes(attempt.verifier), false);
  assert.equal(sealed.includes(attempt.sessionId), false);
  assert.deepEqual(await openGoogleStepUpAttempt(sealed, config.secret, now), attempt);
  const parts = sealed.split(".");
  parts[3] = (parts[3][0] === "A" ? "B" : "A") + parts[3].slice(1);
  assert.equal(await openGoogleStepUpAttempt(parts.join("."), config.secret, now), null);
  assert.equal(await openGoogleStepUpAttempt(sealed, "t".repeat(64), now), null);
  assert.equal(await openGoogleStepUpAttempt(sealed, config.secret, new Date(now.getTime() + 300000)), null);
});

test("default production readiness blocks both start and callback", async () => {
  assert.equal(await beginGoogleAdminStepUp({}, { config: () => null }), null);
  assert.equal(await finishGoogleAdminStepUp("invalid", "invalid", { config: () => null }), null);
});

test("start validates revision and command, and seals the original attempt", async () => {
  const methods = AUTH_METHOD_IDS.map((methodId, position) => ({ methodId, position, enabled: false }));
  const input = { expectedRevision: 1, methods, changeReason: "Test change reason" };
  const deps = {
    config: () => config, admin: async () => admin,
    snapshot: async () => ({ ok: true as const, snapshot: { revision: 1, methods } }),
    challenge: async (value: { actorId: string; sessionId: string; commandDigest: string }) => {
      assert.equal(value.actorId, actorId);
      assert.equal(value.sessionId, sessionId);
      assert.match(value.commandDigest, /^[a-f0-9]{64}$/);
      return { state: attempt.state, nonce: attempt.nonce };
    },
  };
  const result = await beginGoogleAdminStepUp(input, deps);
  assert.ok(result);
  const opened = await openGoogleStepUpAttempt(result.sealedAttempt, config.secret);
  assert.ok(opened);
  assert.equal(opened.state, attempt.state);
  assert.equal(opened.sessionId, sessionId);
  assert.equal(result.authorizationUrl.includes(opened.verifier), false);
  assert.equal(await beginGoogleAdminStepUp({ ...input, expectedRevision: 2 }, deps), null);
});

test("callback rejects different session before exchange and only forwards validated claims", async () => {
  const sealed = await sealGoogleStepUpAttempt(attempt, config.secret);
  let calls = 0;
  const deps = {
    config: () => config, admin: async () => admin,
    verify: async () => { calls++; return { subject: "linked", nonce: attempt.nonce, authTime: 123 }; },
    complete: async (value: { actorId: string; sessionId: string; state: string; subject: string }) => {
      assert.equal(value.actorId, actorId);
      assert.equal(value.sessionId, sessionId);
      assert.equal(value.state, attempt.state);
      assert.equal(value.subject, "linked");
      return { proof: "f".repeat(64), expiresAt: new Date() };
    },
  };
  assert.equal(await finishGoogleAdminStepUp(sealed, "synthetic", {
    ...deps, admin: async () => ({ ...admin, sessionId: "f".repeat(64) }),
  }), null);
  assert.equal(calls, 0);
  assert.ok(await finishGoogleAdminStepUp(sealed, "synthetic", deps));
  assert.equal(calls, 1);
});


test("rollback step-up refuses missing or mismatched recorded history before challenge issuance", async () => {
  const methods = AUTH_METHOD_IDS.map((methodId, position) => ({ methodId, position, enabled: false }));
  const input = { expectedRevision: 3, rollbackRevision: 1, methods, changeReason: "Restore recorded settings" };
  let calls = 0;
  const deps = { config: () => config, admin: async () => admin,
    snapshot: async () => ({ ok: true as const, snapshot: { revision: 3, methods } }),
    recorded: async () => ({ revision: 1, methods }),
    challenge: async () => { calls++; return { state: attempt.state, nonce: attempt.nonce }; },
  };
  assert.equal(await beginGoogleAdminStepUp(input, { ...deps, recorded: async () => null }), null);
  assert.equal(await beginGoogleAdminStepUp(input, { ...deps, recorded: async () => ({ revision: 2, methods }) }), null);
  assert.equal(await beginGoogleAdminStepUp({ ...input, rollbackRevision: 3 }, deps), null);
  assert.equal(calls, 0);
  assert.ok(await beginGoogleAdminStepUp(input, deps));
  assert.equal(calls, 1);
});
