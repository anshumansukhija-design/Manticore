import assert from "node:assert/strict";
import { test } from "node:test";
import { AUTH_METHOD_IDS } from "../models/auth-method-settings";
import type { CurrentAccount } from "./current-account";
import { createAuthMethodHistoryHandler } from "./auth-method-history-handler";

const id = "a".repeat(24);
const admin: CurrentAccount = {
  id, email: "admin@example.test", status: "active",
  grants: [{ userId: id, role: "admin", status: "active", scopeId: null }],
};
const methods = AUTH_METHOD_IDS.map((methodId, position) => ({ methodId, position, enabled: false }));
function record(revision: number) {
  return {
    action: "auth.methods.updated", actorType: "user", actorUserId: id,
    reason: "Authentication settings review", createdAt: new Date("2026-01-01T00:00:00Z"),
    authSettingsTransition: { before: { revision: revision - 1, methods }, after: { revision, methods } },
  };
}
const request = (query = "") => new Request("https://example.test/api/admin/auth-methods/history" + query);

test("history is admin-only and rejects malformed or repeated cursor parameters", async () => {
  let reads = 0;
  const defaults = { account: async () => admin, read: async () => { reads++; return []; } };
  assert.equal((await createAuthMethodHistoryHandler({ ...defaults, account: async () => null })(request())).status, 401);
  assert.equal((await createAuthMethodHistoryHandler({ ...defaults, account: async () => ({ ...admin, grants: [] }) })(request())).status, 403);
  for (const query of ["?limit=100", "?beforeRevision=0", "?beforeRevision=1", "?beforeRevision=2.5", "?beforeRevision=03", "?beforeRevision=9999999999999999", "?beforeRevision=3&beforeRevision=4"]) {
    assert.equal((await createAuthMethodHistoryHandler(defaults)(request(query))).status, 400);
  }
  assert.equal(reads, 0);
});

test("history returns bounded descending records and a cursor without extra audit fields", async () => {
  const handler = createAuthMethodHistoryHandler({ account: async () => admin,
    read: async (cursor, limit) => {
      assert.equal(cursor, 30);
      assert.equal(limit, 21);
      return Array.from({ length: limit }, (_, i) => record(29 - i));
    },
  });
  const response = await handler(request("?beforeRevision=30"));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const { data } = await response.json();
  assert.equal(data.items.length, 20);
  assert.equal(data.nextBeforeRevision, 10);
  assert.deepEqual(Object.keys(data.items[0]).sort(), ["action", "actorType", "actorUserId", "after", "before", "createdAt", "reason"]);
  assert.equal(data.items[0].createdAt, "2026-01-01T00:00:00.000Z");
});

test("history rejects corrupt, untrusted or out-of-order records and handles empty pages", async () => {
  for (const records of [
    [{ ...record(3), providerSecret: "not-for-output" }],
    [{ ...record(3), actorType: "system" }],
    [{ ...record(3), authSettingsTransition: { before: { revision: 1, methods }, after: { revision: 3, methods } } }],
    [record(3), record(4)], [record(5), record(5)],
  ]) {
    const result = await createAuthMethodHistoryHandler({ account: async () => admin, read: async () => records })(request());
    assert.equal(result.status, 503);
    assert.equal((await result.text()).includes("not-for-output"), false);
  }
  const response = await createAuthMethodHistoryHandler({ account: async () => admin, read: async () => [] })(request());
  assert.deepEqual(await response.json(), { data: { items: [], nextBeforeRevision: null } });
});


test("history returns verified rollback provenance and rejects invalid source revisions", async () => {
  const response = await createAuthMethodHistoryHandler({ account: async () => admin,
    read: async () => [{ ...record(4), restoredFromRevision: 1 }],
  })(request());
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.items[0].restoredFromRevision, 1);
  for (const invalid of [
    { ...record(4), restoredFromRevision: 3 },
    { ...record(4), restoredFromRevision: 0 },
    { ...record(4), action: "auth.methods.bootstrapped", actorType: "system", actorUserId: null, restoredFromRevision: 1 },
  ]) assert.equal((await createAuthMethodHistoryHandler({ account: async () => admin, read: async () => [invalid] })(request())).status, 503);
});
