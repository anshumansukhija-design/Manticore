import assert from "node:assert/strict";
import { test } from "node:test";
import { allowAdminStepUpRequest, configuredStepUpOrigin, isSameOriginStepUpMutation, stepUpCookieOptions, STEP_UP_ATTEMPT_COOKIE, STEP_UP_PROOF_COOKIE, STEP_UP_RETURN_PATH } from "./admin-step-up-http";

const origin = "https://example.test";
const actor = "a".repeat(24);

test("trusted origin uses explicit HTTPS configuration only", () => {
  assert.equal(configuredStepUpOrigin(origin), origin);
  for (const value of ["http://example.test", "https://user@example.test", origin + "/path", origin + "?x=1", origin + "#x", "invalid"]) {
    assert.equal(configuredStepUpOrigin(value), null);
  }
});

test("JSON mutations reject foreign or absent origins and mismatched request destinations", () => {
  function request(headers: Record<string, string>, url = origin, method = "POST") {
    return new Request(url + "/api/admin/auth-methods", { method, headers });
  }
  const headers = { origin, "content-type": "application/json; charset=utf-8" };
  assert.equal(isSameOriginStepUpMutation(request(headers), origin), true);
  assert.equal(isSameOriginStepUpMutation(request(headers, origin, "PATCH"), origin), true);
  for (const invalid of [
    request({ ...headers, origin: "https://foreign.test" }),
    request({ "content-type": "application/json" }),
    request({ ...headers, "content-type": "text/plain" }),
    request({ ...headers, "sec-fetch-site": "cross-site" }),
    request(headers, "https://foreign.test"), request(headers, origin, "GET"),
  ]) assert.equal(isSameOriginStepUpMutation(invalid, origin), false);
  assert.equal(isSameOriginStepUpMutation(request(headers), null), false);
});

test("cookie options enforce short-lived secure host-only transport", () => {
  assert.match(STEP_UP_ATTEMPT_COOKIE, /^__Host-/);
  assert.match(STEP_UP_PROOF_COOKIE, /^__Host-/);
  assert.deepEqual(stepUpCookieOptions(), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 300 });
  assert.equal(stepUpCookieOptions(0).maxAge, 0);
  assert.throws(() => stepUpCookieOptions(301));
  assert.equal(STEP_UP_RETURN_PATH, "/admin/settings/authentication");
});

test("rate limits isolate actors, actions and time windows and fail closed on errors", async () => {
  const counts = new Map<string, number>();
  let now = 300_000;
  const deps = { now: () => now, increment: async (key: string, expiry: Date) => {
    assert.match(key, /^[a-f0-9]{64}$/);
    assert.ok(expiry.getTime() > now);
    const count = (counts.get(key) ?? 0) + 1;
    counts.set(key, count);
    return count;
  } };
  for (let i = 0; i < 5; i++) assert.equal(await allowAdminStepUpRequest(actor, "start", deps), true);
  assert.equal(await allowAdminStepUpRequest(actor, "start", deps), false);
  for (let i = 0; i < 10; i++) assert.equal(await allowAdminStepUpRequest(actor, "callback", deps), true);
  assert.equal(await allowAdminStepUpRequest(actor, "callback", deps), false);
  assert.equal(await allowAdminStepUpRequest("b".repeat(24), "start", deps), true);
  now += 300_000;
  assert.equal(await allowAdminStepUpRequest(actor, "start", deps), true);
  assert.equal(await allowAdminStepUpRequest(actor, "start", { increment: async () => { throw new Error("offline"); } }), false);
  assert.equal(await allowAdminStepUpRequest("invalid", "start", deps), false);
});
