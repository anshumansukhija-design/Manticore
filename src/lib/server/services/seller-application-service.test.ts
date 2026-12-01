import assert from "node:assert/strict";
import { test } from "node:test";
import type { ClientSession } from "mongoose";
import { submitSellerApplication, type SellerApplicationServiceRepository } from "./seller-application-service";

const owner = "a".repeat(24);
const id = "b".repeat(24);
const timestamp = new Date("2026-12-01T00:00:00.000Z");
const input = { applicationId: id, expectedUpdatedAt: timestamp.toISOString(), businessName: "Example shop", sellerType: "business" };
function setup(overrides: Partial<SellerApplicationServiceRepository> = {}) {
  const session = {} as ClientSession;
  let writes = 0;
  let audits = 0;
  const repository: SellerApplicationServiceRepository = {
    async connect() {},
    async runTransaction(work) { return work(session); },
    async findAccountStatus(actor, tx) { assert.equal(actor, owner); assert.equal(tx, session); return "active"; },
    async findOwnedApplication(appId, actor, tx) {
      assert.equal(appId, id); assert.equal(actor, owner); assert.equal(tx, session);
      return { id, userId: owner, status: "draft", updatedAt: timestamp };
    },
    async compareAndSet(value, tx) {
      assert.equal(tx, session);
      assert.equal(value.snapshot.userId, owner);
      assert.equal(value.command.expectedStatus, "draft");
      assert.equal(value.command.update.$set.status, "submitted");
      assert.equal(value.command.update.$set.reviewedBy, null);
      assert.equal(value.command.update.$set.sellerProfileId, null);
      assert.equal(value.updatedAt.getTime(), timestamp.getTime() + 1);
      writes++; return true;
    },
    async appendSubmissionAudit(value, tx) {
      assert.equal(tx, session); assert.equal(value.userId, owner); assert.equal(value.applicationId, id);
      assert.ok(value.requestId); audits++;
    },
    ...overrides,
  };
  return {
    dependencies: { repository, resolveUserId: async () => owner, now: () => timestamp },
    counts: () => ({ writes, audits }),
  };
}

test("submits only owned application using trusted actor and monotonic token", async () => {
  const { dependencies, counts } = setup();
  assert.deepEqual(await submitSellerApplication(input, dependencies), {
    ok: true, applicationId: id, status: "submitted", updatedAt: new Date(timestamp.getTime() + 1).toISOString(),
  });
  assert.deepEqual(counts(), { writes: 1, audits: 1 });
});

test("strict input rejects injected authority, invalid timestamp and invalid identity", async () => {
  const { dependencies, counts } = setup();
  for (const invalid of [
    { ...input, userId: owner }, { ...input, status: "approved" }, { ...input, role: "admin" },
    { ...input, expectedUpdatedAt: "2026-12-01" }, { ...input, applicationId: "bad" },
    { ...input, businessName: " " }, { ...input, sellerType: "unknown" },
  ]) assert.deepEqual(await submitSellerApplication(invalid, dependencies), { ok: false, code: "invalid" });
  assert.deepEqual(await submitSellerApplication(input, { ...dependencies, resolveUserId: async () => null }),
    { ok: false, code: "unauthenticated" });
  assert.deepEqual(counts(), { writes: 0, audits: 0 });
});

test("inactive, foreign, missing and stale applications never write or audit", async () => {
  for (const [override, code] of [
    [{ findAccountStatus: async () => "suspended" }, "forbidden"],
    [{ findOwnedApplication: async () => null }, "not_found"],
    [{ findOwnedApplication: async () => ({ id, userId: "c".repeat(24), status: "draft", updatedAt: timestamp }) }, "not_found"],
    [{ findOwnedApplication: async () => ({ id, userId: owner, status: "submitted", updatedAt: timestamp }) }, "conflict"],
    [{ findOwnedApplication: async () => ({ id, userId: owner, status: "draft", updatedAt: new Date(timestamp.getTime() + 1) }) }, "conflict"],
    [{ compareAndSet: async () => false }, "conflict"],
  ] as const) {
    const { dependencies, counts } = setup(override);
    assert.deepEqual(await submitSellerApplication(input, dependencies), { ok: false, code });
    assert.deepEqual(counts(), { writes: 0, audits: 0 });
  }
});

test("audit failure is not returned as success", async () => {
  const { dependencies } = setup({ appendSubmissionAudit: async () => { throw new Error("private detail"); } });
  assert.deepEqual(await submitSellerApplication(input, dependencies), { ok: false, code: "unavailable" });
});
