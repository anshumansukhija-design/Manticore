import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { generateKeyPair, SignJWT, createLocalJWKSet, exportJWK } from "jose";
import { buildGoogleStepUpAuthorizationUrl, verifyGoogleStepUpCallback } from "./google-step-up-adapter";

const config = { clientId: "test-client", clientSecret: "test-secret", redirectUri: "https://example.test/step-up/callback" };
const attempt = { state: "a".repeat(64), nonce: "b".repeat(64), verifier: "c".repeat(64) };
const now = new Date("2026-12-01T00:05:00Z");
const seconds = now.getTime() / 1000;
const accessToken = "synthetic-access-token";
const accessHash = createHash("sha256").update(accessToken).digest().subarray(0, 16).toString("base64url");
const callback = config.redirectUri + "?" + new URLSearchParams({
  state: attempt.state, iss: "https://accounts.google.com", code: "synthetic-code",
});

test("authorization URL requests auth_time and S256 PKCE without exposing secrets", () => {
  const raw = buildGoogleStepUpAuthorizationUrl(config, attempt);
  assert.ok(raw);
  const url = new URL(raw);
  assert.equal(url.origin, "https://accounts.google.com");
  assert.equal(url.searchParams.get("nonce"), attempt.nonce);
  assert.equal(url.searchParams.get("state"), attempt.state);
  assert.equal(url.searchParams.get("code_challenge_method"), "S256");
  assert.equal(url.searchParams.get("code_challenge"), createHash("sha256").update(attempt.verifier).digest("base64url"));
  assert.deepEqual(JSON.parse(url.searchParams.get("claims") ?? ""), { id_token: { auth_time: { essential: true } } });
  assert.equal(raw.includes(config.clientSecret), false);
  assert.equal(raw.includes(attempt.verifier), false);
  assert.equal(buildGoogleStepUpAuthorizationUrl({ ...config, redirectUri: "http://example.test/callback" }, attempt), null);
});

test("callback validates state and issuer before exchanging any code", async () => {
  for (const url of [
    callback.replace(attempt.state, "wrong"),
    callback + "&state=" + attempt.state,
    callback.replace("example.test", "wrong.test"),
    callback + "&error=denied",
    callback.replace("accounts.google.com", "wrong.test"),
  ]) {
    let calls = 0;
    assert.equal(await verifyGoogleStepUpCallback(config, attempt, url, {
      fetch: async () => { calls++; throw new Error("unexpected exchange"); },
    }), null);
    assert.equal(calls, 0);
  }
});

test("verifies signature and fresh claims; rejects mismatches and forged or stale tokens", async () => {
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  const other = await generateKeyPair("RS256");
  const keys = createLocalJWKSet({ keys: [{ ...await exportJWK(publicKey), kid: "test", alg: "RS256" }] });
  const base = {
    iss: "https://accounts.google.com", aud: config.clientId, sub: "linked-subject",
    nonce: attempt.nonce, auth_time: seconds - 1, iat: seconds - 1, exp: seconds + 60,
    at_hash: accessHash,
  };
  async function verify(overrides: Record<string, unknown> = {}, signingKey = privateKey) {
    const token = await new SignJWT({ ...base, ...overrides })
      .setProtectedHeader({ alg: "RS256", kid: "test" }).sign(signingKey);
    return verifyGoogleStepUpCallback(config, attempt, callback, {
      keys, now: () => now,
      fetch: async (url, init) => {
        assert.equal(url, "https://oauth2.googleapis.com/token");
        assert.equal(init?.redirect, "error");
        assert.ok(init?.body instanceof URLSearchParams);
        assert.equal(init.body.get("code_verifier"), attempt.verifier);
        return Response.json({ id_token: token, access_token: accessToken, token_type: "Bearer" });
      },
    });
  }
  assert.deepEqual(await verify(), { subject: "linked-subject", nonce: attempt.nonce, authTime: seconds - 1 });
  for (const override of [
    { nonce: "wrong" }, { auth_time: undefined }, { auth_time: seconds - 301 },
    { auth_time: seconds + 1 }, { iss: "https://wrong.test" }, { aud: "wrong-client" },
    { azp: "wrong-client" }, { exp: seconds - 1 }, { at_hash: "wrong" },
  ]) assert.equal(await verify(override), null);
  assert.equal(await verify({}, other.privateKey), null);
});
