import assert from "node:assert/strict";
import { test } from "node:test";
import { AUTH_METHOD_IDS } from "../models/auth-method-settings";
import type { CurrentAccount } from "./current-account";
import { createAuthMethodPreviewHandler } from "./auth-method-preview-handler";
import { getAuthMethodReadiness } from "./auth-method-readiness";

const origin = "https://example.test";
const id = "a".repeat(24);
const admin: CurrentAccount = {
  id, email: "admin@example.test", status: "active",
  grants: [{ userId: id, role: "admin", status: "active", scopeId: null }],
};
const methods = AUTH_METHOD_IDS.map((methodId, position) => ({ methodId, enabled: false, position }));
const payload = { expectedRevision: 7, methods: methods.map((item) => ({
  ...item, position: item.position === 0 ? 1 : item.position === 1 ? 0 : item.position,
})), changeReason: "Review authentication method order" };
const defaults = {
  origin: () => origin,
  account: async () => admin,
  snapshot: async () => ({ ok: true as const, snapshot: { revision: 7, methods } }),
  readiness: () => getAuthMethodReadiness({}),
};
function request(body: unknown = payload, source = origin) {
  return new Request(origin + "/api/admin/auth-methods/preview", {
    method: "POST", headers: { origin: source, "content-type": "application/json" }, body: JSON.stringify(body),
  });
}

test("preview returns exact proposed ordering and requires fresh authentication without mutation", async () => {
  const original = structuredClone(methods);
  const response = await createAuthMethodPreviewHandler(defaults)(request());
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const result = await response.json();
  assert.equal(result.data.currentRevision, 7);
  assert.equal(result.data.proposedRevision, 8);
  assert.equal(result.data.requiresFreshAuthentication, true);
  assert.deepEqual(result.data.changes.map((item: { methodId: string }) => item.methodId), [AUTH_METHOD_IDS[1], AUTH_METHOD_IDS[0], ...AUTH_METHOD_IDS.slice(2)]);
  assert.deepEqual(result.data.changes[0], {
    methodId: AUTH_METHOD_IDS[1],
    before: { enabled: false, position: 1, available: false },
    after: { enabled: false, position: 0, available: false },
    changed: true,
  });
  assert.deepEqual(methods, original);
  assert.equal(JSON.stringify(result).includes("stepUpProof"), false);
});

test("preview denies non-admins, invalid origin, stale revision, blocked methods and injected fields", async () => {
  const handler = createAuthMethodPreviewHandler(defaults);
  assert.equal((await handler(request(payload, "https://foreign.test"))).status, 403);
  assert.equal((await createAuthMethodPreviewHandler({ ...defaults, account: async () => null })(request())).status, 401);
  assert.equal((await createAuthMethodPreviewHandler({ ...defaults, account: async () => ({ ...admin, grants: [] }) })(request())).status, 403);
  assert.equal((await handler(request({ ...payload, expectedRevision: 6 }))).status, 409);
  assert.equal((await handler(request({ ...payload, methods: payload.methods.map((item) => ({ ...item, enabled: true })) }))).status, 400);
  assert.equal((await handler(request({ ...payload, stepUpProof: "a".repeat(64) }))).status, 400);
  assert.equal((await handler(request({ ...payload, changeReason: "x".repeat(17000) }))).status, 400);
  assert.equal((await createAuthMethodPreviewHandler({ ...defaults, snapshot: async () => ({ ok: false as const, code: "unavailable" as const }) })(request())).status, 503);
});


test("rollback preview requires exact recorded settings and returns the source revision", async () => {
  const input = { ...payload, rollbackRevision: 2 };
  const invalid = await createAuthMethodPreviewHandler({ ...defaults, recorded: async () => ({ revision: 2, methods }) })(request(input));
  assert.equal(invalid.status, 400);
  const valid = await createAuthMethodPreviewHandler({ ...defaults, recorded: async () => ({ revision: 2, methods: payload.methods }) })(request(input));
  assert.equal(valid.status, 200);
  const result = await valid.json();
  assert.equal(result.data.rollbackRevision, 2);
  assert.equal(result.data.requiresFreshAuthentication, true);
});
