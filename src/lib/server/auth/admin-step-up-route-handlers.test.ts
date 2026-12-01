import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import type { CurrentAccount } from "./current-account";
import { createAdminStepUpRouteHandlers } from "./admin-step-up-route-handlers";
import { STEP_UP_ATTEMPT_COOKIE, STEP_UP_PROOF_COOKIE } from "./admin-step-up-http";

const origin = "https://example.test";
const startPath = "/api/admin/auth-methods/step-up";
const callbackPath = startPath + "/callback";
const adminId = "a".repeat(24);
const admin: CurrentAccount = {
  id: adminId, email: "admin@example.test", status: "active",
  grants: [{ userId: adminId, role: "admin", status: "active", scopeId: null }],
};
const attempt = "encrypted-attempt";
const proof = "b".repeat(64);
const now = Date.parse("2026-12-01T00:00:00Z");
const defaults = {
  origin: () => origin,
  account: async () => admin,
  allow: async () => true,
  begin: async () => ({
    authorizationUrl: "https://accounts.google.com/o/oauth2/v2/auth?state=synthetic",
    sealedAttempt: attempt,
  }),
  finish: async () => ({ proof, expiresAt: new Date(now + 120_000) }),
  now: () => now,
};

function start(body = "{}", headers: Record<string, string> = {}) {
  return new NextRequest(origin + startPath, {
    method: "POST", body,
    headers: { origin, "content-type": "application/json", ...headers },
  });
}

function callback(cookie = attempt, url = origin + callbackPath + "?code=synthetic") {
  return new NextRequest(url, { headers: cookie ? { cookie: STEP_UP_ATTEMPT_COOKIE + "=" + cookie } : {} });
}

test("start denies invalid origin, missing admin and exhausted rate limit before provider flow", async () => {
  let calls = 0;
  const deps = { ...defaults, begin: async () => { calls++; return defaults.begin(); } };
  assert.equal((await createAdminStepUpRouteHandlers(deps).POST(start("{}", { origin: "https://foreign.test" }))).status, 403);
  assert.equal((await createAdminStepUpRouteHandlers({ ...deps, account: async () => null }).POST(start())).status, 401);
  assert.equal((await createAdminStepUpRouteHandlers({ ...deps, account: async () => ({ ...admin, grants: [] }) }).POST(start())).status, 403);
  assert.equal((await createAdminStepUpRouteHandlers({ ...deps, allow: async () => false }).POST(start())).status, 429);
  assert.equal((await createAdminStepUpRouteHandlers(deps).POST(start("not-json"))).status, 400);
  assert.equal((await createAdminStepUpRouteHandlers(deps).POST(start(JSON.stringify({ data: "x".repeat(16384) })))).status, 400);
  assert.equal(calls, 0);
});

test("start returns only the allowed provider URL and sets secure attempt cookie", async () => {
  const result = await createAdminStepUpRouteHandlers(defaults).POST(start());
  assert.equal(result.status, 200);
  assert.equal(result.headers.get("cache-control"), "no-store");
  assert.equal(result.headers.get("referrer-policy"), "no-referrer");
  const payload = await result.json();
  assert.deepEqual(payload, { data: { authorizationUrl: (await defaults.begin()).authorizationUrl } });
  const cookie = result.cookies.get(STEP_UP_ATTEMPT_COOKIE);
  assert.equal(cookie?.value, attempt);
  assert.equal(cookie?.httpOnly, true);
  assert.equal(cookie?.secure, true);
  assert.equal(cookie?.sameSite, "lax");
  assert.equal(cookie?.path, "/");
  assert.equal(cookie?.maxAge, 300);
  assert.equal(result.cookies.get(STEP_UP_PROOF_COOKIE)?.maxAge, 0);
  assert.equal((await createAdminStepUpRouteHandlers({
    ...defaults, begin: async () => ({ authorizationUrl: "https://foreign.test", sealedAttempt: attempt }),
  }).POST(start())).status, 503);
});

test("callback delivers proof only in a short-lived secure cookie and fixed redirect", async () => {
  const result = await createAdminStepUpRouteHandlers(defaults).GET(callback());
  assert.equal(result.status, 303);
  assert.equal(result.headers.get("location"), origin + "/admin/settings/authentication?stepUp=success");
  assert.equal(result.headers.get("cache-control"), "no-store");
  assert.equal(result.headers.get("referrer-policy"), "no-referrer");
  const cookie = result.cookies.get(STEP_UP_PROOF_COOKIE);
  assert.equal(cookie?.value, proof);
  assert.equal(cookie?.httpOnly, true);
  assert.equal(cookie?.secure, true);
  assert.equal(cookie?.maxAge, 120);
  assert.equal(result.cookies.get(STEP_UP_ATTEMPT_COOKIE)?.maxAge, 0);
  assert.equal(result.headers.get("location")?.includes(proof), false);
});

test("callback rejects missing attempt, non-admin, rate limit, failed verification and expiry", async () => {
  let calls = 0;
  const deps = { ...defaults, finish: async () => { calls++; return defaults.finish(); } };
  for (const result of [
    await createAdminStepUpRouteHandlers(deps).GET(callback("")),
    await createAdminStepUpRouteHandlers({ ...deps, account: async () => null }).GET(callback()),
    await createAdminStepUpRouteHandlers({ ...deps, allow: async () => false }).GET(callback()),
    await createAdminStepUpRouteHandlers({ ...deps, finish: async () => null }).GET(callback()),
    await createAdminStepUpRouteHandlers({ ...deps, finish: async () => ({ proof, expiresAt: new Date(now) }) }).GET(callback()),
  ]) {
    assert.equal(result.headers.get("location"), origin + "/admin/settings/authentication?stepUp=failed");
    assert.equal(result.cookies.get(STEP_UP_PROOF_COOKIE)?.maxAge, 0);
    assert.equal(result.cookies.get(STEP_UP_ATTEMPT_COOKIE)?.maxAge, 0);
  }
  assert.equal(calls, 0);
  assert.equal((await createAdminStepUpRouteHandlers(deps).GET(callback(attempt, "https://foreign.test" + callbackPath))).status, 403);
  assert.equal(calls, 0);
});


test("callback rejects ambiguous or malformed attempt cookies before provider exchange", async () => {
  let calls = 0;
  const handlers = createAdminStepUpRouteHandlers({
    ...defaults, finish: async () => { calls++; return defaults.finish(); },
  });
  for (const cookie of [
    `${STEP_UP_ATTEMPT_COOKIE}=${attempt}; ${STEP_UP_ATTEMPT_COOKIE}=${attempt}`,
    `${STEP_UP_ATTEMPT_COOKIE}=${attempt}; ${STEP_UP_ATTEMPT_COOKIE}=other`,
    `${STEP_UP_ATTEMPT_COOKIE}=bad%20value`,
    `${STEP_UP_ATTEMPT_COOKIE}=${"x".repeat(3801)}`,
  ]) {
    const result = await handlers.GET(new NextRequest(origin + callbackPath, { headers: { cookie } }));
    assert.equal(result.headers.get("location"), origin + "/admin/settings/authentication?stepUp=failed");
    assert.equal(result.cookies.get(STEP_UP_ATTEMPT_COOKIE)?.maxAge, 0);
    assert.equal(result.cookies.get(STEP_UP_PROOF_COOKIE)?.maxAge, 0);
  }
  assert.equal(calls, 0);
  const result = await handlers.GET(new NextRequest(origin + callbackPath, {
    headers: { cookie: `other=unrelated; ${STEP_UP_ATTEMPT_COOKIE}=${attempt}` },
  }));
  assert.equal(result.headers.get("location"), origin + "/admin/settings/authentication?stepUp=success");
  assert.equal(calls, 1);
});
