import assert from "node:assert/strict";
import { test } from "node:test";
import type { ClientSession } from "mongoose";
import { decideSellerApplicationReview, createSellerReviewDecisionRepository, startSellerApplicationReview, createSellerReviewStartRepository, editSellerApplicationDraft, withdrawSellerApplication, createSellerApplicationMutationRepository, submitSellerApplication, createSellerApplicationDraft, readLatestSellerApplication, type SellerApplicationView, type SellerApplicationServiceRepository } from "./seller-application-service";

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


const draftInput = { businessName: "Example shop", sellerType: "business" };
const draftView: SellerApplicationView = {
  applicationId: id, applicationVersion: 1, businessName: "Example shop", sellerType: "business",
  status: "draft", updatedAt: timestamp.toISOString(), submittedAt: null,
};
function draftSetup(current: SellerApplicationView | null = null) {
  let inserts = 0, audits = 0;
  const base = setup().dependencies.repository;
  const repository = {
    connect: base.connect, runTransaction: base.runTransaction, findAccountStatus: base.findAccountStatus,
    async findLatestOwned(actor: string) {
      assert.equal(actor, owner);
      return current ? { ownerId: owner, application: current } : null;
    },
    async insertDraft(value: { userId: string; applicationVersion: number }) {
      assert.equal(value.userId, owner); inserts++;
      return { ownerId: owner, application: { ...draftView, applicationVersion: value.applicationVersion } };
    },
    async appendDraftAudit(value: { userId: string; applicationId: string; requestId: string }) {
      assert.equal(value.userId, owner); assert.equal(value.applicationId, id); assert.ok(value.requestId); audits++;
    },
  };
  return { repository, resolveUserId: async () => owner, counts: () => ({ inserts, audits }) };
}

test("draft creation and owned retrieval expose only the applicant view", async () => {
  const deps = draftSetup();
  assert.deepEqual(await readLatestSellerApplication(deps), { ok: true, application: null });
  assert.deepEqual(await createSellerApplicationDraft(draftInput, deps), { ok: true, application: draftView });
  assert.deepEqual(deps.counts(), { inserts: 1, audits: 1 });
  const read = draftSetup(draftView);
  assert.deepEqual(await readLatestSellerApplication(read), { ok: true, application: draftView });
  assert.deepEqual(read.counts(), { inserts: 0, audits: 0 });
});

test("draft creation denies injected fields, inactive actors, and nonwithdrawn existing applications", async () => {
  const deps = draftSetup();
  for (const value of [{ ...draftInput, userId: owner }, { ...draftInput, applicationVersion: 2 },
    { ...draftInput, status: "approved" }, { ...draftInput, sellerProfileId: id }]) {
    assert.deepEqual(await createSellerApplicationDraft(value, deps), { ok: false, code: "invalid" });
  }
  const inactive = { ...deps, repository: { ...deps.repository, findAccountStatus: async () => "suspended" } };
  assert.deepEqual(await createSellerApplicationDraft(draftInput, inactive), { ok: false, code: "forbidden" });
  assert.deepEqual(await readLatestSellerApplication(inactive), { ok: false, code: "forbidden" });
  assert.deepEqual(await readLatestSellerApplication({ ...deps, resolveUserId: async () => "bad" }), { ok: false, code: "unauthenticated" });
  for (const status of ["draft", "submitted", "underReview", "needsInformation", "approved", "rejected"] as const) {
    const existing = draftSetup({ ...draftView, status });
    assert.deepEqual(await createSellerApplicationDraft(draftInput, existing), { ok: false, code: "conflict" });
    assert.deepEqual(existing.counts(), { inserts: 0, audits: 0 });
  }
  assert.deepEqual(deps.counts(), { inserts: 0, audits: 0 });
});

test("withdrawal creates a new version; duplicate insert, malformed projection and audit errors fail closed", async () => {
  const deps = draftSetup({ ...draftView, status: "withdrawn" });
  assert.deepEqual(await createSellerApplicationDraft(draftInput, deps), {
    ok: true, application: { ...draftView, applicationVersion: 2 },
  });
  const empty = draftSetup();
  assert.deepEqual(await createSellerApplicationDraft(draftInput, {
    ...empty, repository: { ...empty.repository, insertDraft: async () => { throw { code: 11000 }; } },
  }), { ok: false, code: "conflict" });
  assert.deepEqual(await readLatestSellerApplication({
    ...empty, repository: { ...empty.repository, findLatestOwned: async () => ({ ownerId: id, application: draftView }) },
  }), { ok: false, code: "unavailable" });
  assert.deepEqual(await readLatestSellerApplication({
    ...empty, repository: { ...empty.repository, findLatestOwned: async () => ({
      ownerId: owner, application: { ...draftView, decisionNote: "internal" },
    }) },
  }), { ok: false, code: "unavailable" });
  assert.deepEqual(empty.counts(), { inserts: 0, audits: 0 });
  assert.deepEqual(await createSellerApplicationDraft(draftInput, {
    ...empty, repository: { ...empty.repository, appendDraftAudit: async () => { throw new Error("private"); } },
  }), { ok: false, code: "unavailable" });
});


function mutationSetup(current: SellerApplicationView = draftView) {
  const base = setup().dependencies.repository;
  let writes = 0, audits = 0;
  const repository: ReturnType<typeof createSellerApplicationMutationRepository> = {
    connect: base.connect, runTransaction: base.runTransaction, findAccountStatus: base.findAccountStatus,
    async findOwnedView() { return { ownerId: owner, application: current }; },
    async mutate(view, actor, mutation, updatedAt) {
      assert.equal(actor, owner); writes++;
      return { ownerId: owner, application: { ...view,
        ...(mutation.kind === "edit" ? mutation.data : { status: "withdrawn" as const }),
        updatedAt: updatedAt.toISOString() } };
    },
    async appendMutationAudit(value) { assert.equal(value.userId, owner); audits++; },
  };
  return { repository, resolveUserId: async () => owner, now: () => timestamp, counts: () => ({ writes, audits }) };
}
const withdrawal = { applicationId: id, expectedUpdatedAt: timestamp.toISOString() };
test("owned draft edit and submitted withdrawal advance token without changing version", async () => {
  const deps = mutationSetup();
  assert.deepEqual(await editSellerApplicationDraft({ ...input, businessName: "New shop" }, deps), {
    ok: true, application: { ...draftView, businessName: "New shop", updatedAt: new Date(+timestamp + 1).toISOString() },
  });
  assert.deepEqual(deps.counts(), { writes: 1, audits: 1 });
  const submitted = { ...draftView, status: "submitted" as const, submittedAt: timestamp.toISOString() };
  const withdraw = mutationSetup(submitted);
  assert.deepEqual(await withdrawSellerApplication(withdrawal, withdraw), {
    ok: true, application: { ...submitted, status: "withdrawn", updatedAt: new Date(+timestamp + 1).toISOString() },
  });
  assert.deepEqual(withdraw.counts(), { writes: 1, audits: 1 });
});
test("applicant mutations reject injection, stale tokens, foreign owner, inactive actor and wrong state", async () => {
  const deps = mutationSetup();
  assert.deepEqual(await editSellerApplicationDraft({ ...input, status: "approved" }, deps), { ok: false, code: "invalid" });
  assert.deepEqual(await withdrawSellerApplication({ ...withdrawal, userId: owner }, deps), { ok: false, code: "invalid" });
  assert.deepEqual(await withdrawSellerApplication(withdrawal, deps), { ok: false, code: "conflict" });
  assert.deepEqual(await editSellerApplicationDraft({ ...input, expectedUpdatedAt: new Date(+timestamp + 1).toISOString() }, deps), { ok: false, code: "conflict" });
  assert.deepEqual(await editSellerApplicationDraft(input, { ...deps, resolveUserId: async () => null }), { ok: false, code: "unauthenticated" });
  assert.deepEqual(await editSellerApplicationDraft(input, { ...deps, repository: { ...deps.repository, findAccountStatus: async () => "closed" } }), { ok: false, code: "forbidden" });
  assert.deepEqual(await editSellerApplicationDraft(input, { ...deps, repository: { ...deps.repository, findOwnedView: async () => ({ ownerId: id, application: draftView }) } }), { ok: false, code: "not_found" });
  assert.deepEqual(await editSellerApplicationDraft(input, { ...deps, repository: { ...deps.repository, mutate: async () => null } }), { ok: false, code: "conflict" });
  assert.deepEqual(await withdrawSellerApplication(withdrawal, mutationSetup({ ...draftView, status: "underReview" })), { ok: false, code: "conflict" });
  assert.deepEqual(deps.counts(), { writes: 0, audits: 0 });
  assert.deepEqual(await editSellerApplicationDraft(input, { ...deps, repository: { ...deps.repository, appendMutationAudit: async () => { throw new Error("private"); } } }), { ok: false, code: "unavailable" });
});


const reviewerId = "d".repeat(24);
const reviewInput = { applicationId: id, expectedUpdatedAt: timestamp.toISOString() };
function reviewSetup(overrides: Partial<ReturnType<typeof createSellerReviewStartRepository>> = {}) {
  let writes = 0, audits = 0;
  const session = {} as ClientSession;
  const repository: ReturnType<typeof createSellerReviewStartRepository> = {
    async connect() {},
    async runTransaction(work) { return work(session); },
    async findAccountStatus(actor, tx) { assert.equal(actor, reviewerId); assert.equal(tx, session); return "active"; },
    async listActiveGrants(actor, tx) {
      assert.equal(actor, reviewerId); assert.equal(tx, session);
      return [{ userId: actor, role: "admin", status: "active", scopeId: null }];
    },
    async findApplication(target, tx) {
      assert.equal(target, id); assert.equal(tx, session);
      return { id, userId: owner, status: "submitted", updatedAt: timestamp };
    },
    async startReview(snapshot, updatedAt, tx) {
      assert.equal(snapshot.id, id); assert.equal(snapshot.status, "submitted");
      assert.equal(updatedAt.getTime(), timestamp.getTime() + 1); assert.equal(tx, session);
      writes++; return true;
    },
    async appendReviewStartAudit(value, tx) {
      assert.equal(value.userId, reviewerId); assert.equal(value.applicationId, id);
      assert.ok(value.requestId); assert.equal(tx, session); audits++;
    },
    ...overrides,
  };
  return { dependencies: { repository, resolveUserId: async () => reviewerId, now: () => timestamp },
    counts: () => ({ writes, audits }) };
}

test("review start uses trusted administrator and advances only the submitted state", async () => {
  const { dependencies, counts } = reviewSetup();
  assert.deepEqual(await startSellerApplicationReview(reviewInput, dependencies), {
    ok: true, applicationId: id, status: "underReview",
    updatedAt: new Date(timestamp.getTime() + 1).toISOString(),
  });
  assert.deepEqual(counts(), { writes: 1, audits: 1 });
});

test("review start rejects injected authority, non-admin, revoked and scoped grants", async () => {
  const { dependencies, counts } = reviewSetup();
  for (const invalid of [{ ...reviewInput, userId: reviewerId }, { ...reviewInput, status: "approved" },
    { ...reviewInput, reviewedBy: reviewerId }, { ...reviewInput, expectedUpdatedAt: "bad" }]) {
    assert.deepEqual(await startSellerApplicationReview(invalid, dependencies), { ok: false, code: "invalid" });
  }
  assert.deepEqual(await startSellerApplicationReview(reviewInput, { ...dependencies, resolveUserId: async () => null }),
    { ok: false, code: "unauthenticated" });
  for (const grants of [
    [],
    [{ userId: reviewerId, role: "support", status: "active", scopeId: null }],
    [{ userId: reviewerId, role: "admin", status: "revoked", scopeId: null }],
    [{ userId: reviewerId, role: "admin", status: "active", scopeId: id }],
    [{ userId: owner, role: "admin", status: "active", scopeId: null }],
  ] satisfies Awaited<ReturnType<ReturnType<typeof createSellerReviewStartRepository>["listActiveGrants"]>>[]) {
    const denied = reviewSetup({ listActiveGrants: async () => grants });
    assert.deepEqual(await startSellerApplicationReview(reviewInput, denied.dependencies), { ok: false, code: "forbidden" });
    assert.deepEqual(denied.counts(), { writes: 0, audits: 0 });
  }
  const inactive = reviewSetup({ findAccountStatus: async () => "suspended" });
  assert.deepEqual(await startSellerApplicationReview(reviewInput, inactive.dependencies), { ok: false, code: "forbidden" });
  assert.deepEqual(counts(), { writes: 0, audits: 0 });
});

test("review start denies missing, wrong-state, stale and racing applications", async () => {
  for (const status of ["draft", "underReview", "needsInformation", "approved", "rejected", "withdrawn"]) {
    const denied = reviewSetup({ findApplication: async () => ({ id, userId: owner, status, updatedAt: timestamp }) });
    assert.deepEqual(await startSellerApplicationReview(reviewInput, denied.dependencies), { ok: false, code: "conflict" });
    assert.deepEqual(denied.counts(), { writes: 0, audits: 0 });
  }
  const missing = reviewSetup({ findApplication: async () => null });
  assert.deepEqual(await startSellerApplicationReview(reviewInput, missing.dependencies), { ok: false, code: "not_found" });
  const stale = reviewSetup();
  assert.deepEqual(await startSellerApplicationReview({ ...reviewInput, expectedUpdatedAt: new Date(timestamp.getTime() - 1).toISOString() }, stale.dependencies), { ok: false, code: "conflict" });
  const conflict = reviewSetup({ startReview: async () => false });
  assert.deepEqual(await startSellerApplicationReview(reviewInput, conflict.dependencies), { ok: false, code: "conflict" });
  const failed = reviewSetup({ appendReviewStartAudit: async () => { throw new Error("private failure"); } });
  assert.deepEqual(await startSellerApplicationReview(reviewInput, failed.dependencies), { ok: false, code: "unavailable" });
});


const decisionInput = { ...reviewInput, decision: "needsInformation", feedbackCodes: ["businessNameCorrection"], decisionNote: "Additional business evidence required" };
function decisionSetup(overrides: Partial<ReturnType<typeof createSellerReviewDecisionRepository>> = {}) {
  const base = reviewSetup().dependencies.repository;
  let writes = 0, audits = 0;
  const repository: ReturnType<typeof createSellerReviewDecisionRepository> = {
    connect: base.connect, runTransaction: base.runTransaction, findAccountStatus: base.findAccountStatus,
    listActiveGrants: base.listActiveGrants,
    async findApplication() { return { id, userId: owner, status: "underReview", updatedAt: timestamp }; },
    async decide(snapshot, command) {
      assert.equal(snapshot.id, id); assert.equal(snapshot.status, "underReview");
      assert.equal(command.reviewerId, reviewerId); assert.equal(command.decisionNote, decisionInput.decisionNote);
      assert.equal(command.updatedAt.getTime(), timestamp.getTime() + 1); writes++; return true;
    },
    async appendDecisionAudit(value) {
      assert.equal(value.applicationId, id); assert.equal(value.userId, reviewerId);
      assert.equal(value.decisionNote, decisionInput.decisionNote); assert.ok(value.requestId); audits++;
    },
    ...overrides,
  };
  return { dependencies: { repository, resolveUserId: async () => reviewerId, now: () => timestamp },
    counts: () => ({ writes, audits }) };
}

test("non-approval review decisions are actor-attributed and expose no internal rationale", async () => {
  for (const decision of ["needsInformation", "rejected"]) {
    const { dependencies, counts } = decisionSetup();
    assert.deepEqual(await decideSellerApplicationReview({
      ...decisionInput,
      decision,
      feedbackCodes: decision === "needsInformation"
        ? decisionInput.feedbackCodes
        : [],
    }, dependencies), {
      ok: true, applicationId: id, status: decision, updatedAt: new Date(timestamp.getTime() + 1).toISOString(),
    });
    assert.deepEqual(counts(), { writes: 1, audits: 1 });
  }
});

test("review decisions reject invalid input, approval, injected authority, and unauthorized actors", async () => {
  const { dependencies, counts } = decisionSetup();
  for (const invalid of [
    { ...decisionInput, decision: "approved" }, { ...decisionInput, decisionNote: " " },
    { ...decisionInput, decisionNote: "x".repeat(501) }, { ...decisionInput, decisionNote: "short" },
    { ...decisionInput, decisionNote: "Invalid\nreason" }, { ...decisionInput, reviewerId },
    { ...decisionInput, sellerProfileId: id }, { ...decisionInput, expectedUpdatedAt: "bad" },
  ]) assert.deepEqual(await decideSellerApplicationReview(invalid, dependencies), { ok: false, code: "invalid" });
  assert.deepEqual(await decideSellerApplicationReview(decisionInput, { ...dependencies, resolveUserId: async () => null }),
    { ok: false, code: "unauthenticated" });
  for (const override of [
    { findAccountStatus: async () => "suspended" },
    { listActiveGrants: async () => [] },
    { findApplication: async () => ({ id, userId: reviewerId, status: "underReview", updatedAt: timestamp }) },
  ]) {
    const denied = decisionSetup(override);
    assert.deepEqual(await decideSellerApplicationReview(decisionInput, denied.dependencies), { ok: false, code: "forbidden" });
    assert.deepEqual(denied.counts(), { writes: 0, audits: 0 });
  }
  const selfStart = reviewSetup({ findApplication: async () => ({ id, userId: reviewerId, status: "submitted", updatedAt: timestamp }) });
  assert.deepEqual(await startSellerApplicationReview(reviewInput, selfStart.dependencies), { ok: false, code: "forbidden" });
  assert.deepEqual(selfStart.counts(), { writes: 0, audits: 0 });
  assert.deepEqual(counts(), { writes: 0, audits: 0 });
});

test("review decision rejects stale, wrong-state and missing targets and fails closed on audit failure", async () => {
  for (const status of ["draft", "submitted", "needsInformation", "approved", "rejected", "withdrawn"]) {
    const denied = decisionSetup({ findApplication: async () => ({ id, userId: owner, status, updatedAt: timestamp }) });
    assert.deepEqual(await decideSellerApplicationReview(decisionInput, denied.dependencies), { ok: false, code: "conflict" });
    assert.deepEqual(denied.counts(), { writes: 0, audits: 0 });
  }
  const missing = decisionSetup({ findApplication: async () => null });
  assert.deepEqual(await decideSellerApplicationReview(decisionInput, missing.dependencies), { ok: false, code: "not_found" });
  const stale = decisionSetup();
  assert.deepEqual(await decideSellerApplicationReview({ ...decisionInput, expectedUpdatedAt: new Date(timestamp.getTime() - 1).toISOString() }, stale.dependencies), { ok: false, code: "conflict" });
  const race = decisionSetup({ decide: async () => false });
  assert.deepEqual(await decideSellerApplicationReview(decisionInput, race.dependencies), { ok: false, code: "conflict" });
  const failure = decisionSetup({ appendDecisionAudit: async () => { throw new Error("private failure"); } });
  assert.deepEqual(await decideSellerApplicationReview(decisionInput, failure.dependencies), { ok: false, code: "unavailable" });
});


import {
  listSellerApplicationsForAdmin,
  readSellerApplicationForAdmin,
  createSellerAdminReadRepository,
} from "./seller-application-service";

function adminReadSetup() {
  const base = setup().dependencies.repository;

  const application: SellerApplicationView = {
    ...draftView,
    status: "submitted",
    submittedAt: timestamp.toISOString(),
  };

  let reads = 0;

  const repository: ReturnType<
    typeof createSellerAdminReadRepository
  > = {
    connect: base.connect,
    runTransaction: base.runTransaction,
    findAccountStatus: async () => "active",

    listActiveGrants: async () => [{
      userId: owner,
      role: "admin",
      status: "active",
      scopeId: null,
    }],

    async listApplications() {
      reads++;
      return [application];
    },

    async findReadableApplication() {
      reads++;
      return application;
    },
  };

  return {
    application,
    dependencies: {
      repository,
      resolveUserId: async () => owner,
    },
    reads: () => reads,
  };
}

test("admin reads expose only permitted application fields", async () => {
  const { application, dependencies } = adminReadSetup();

  assert.deepEqual(
    await listSellerApplicationsForAdmin({}, dependencies),
    {
      ok: true,
      applications: [application],
      nextCursor: null,
    },
  );

  assert.deepEqual(
    await readSellerApplicationForAdmin(
      { applicationId: id },
      dependencies,
    ),
    { ok: true, application },
  );
});

test("admin reads reject invalid input before querying", async () => {
  const { dependencies, reads } = adminReadSetup();

  for (const invalid of [
    { limit: 0 },
    { limit: 51 },
    { limit: 1.5 },
    { status: "draft" },
    { status: "unknown" },
    { before: "invalid" },
    { role: "admin" },
    { userId: owner },
  ]) {
    assert.deepEqual(
      await listSellerApplicationsForAdmin(
        invalid,
        dependencies,
      ),
      { ok: false, code: "invalid" },
    );
  }

  assert.equal(reads(), 0);
});

test("admin reads deny unauthorized accounts and grants", async () => {
  const { dependencies, reads } = adminReadSetup();

  const denied = [
    {
      ...dependencies,
      resolveUserId: async () => null,
    },
    {
      ...dependencies,
      repository: {
        ...dependencies.repository,
        findAccountStatus: async () => "suspended",
      },
    },
    {
      ...dependencies,
      repository: {
        ...dependencies.repository,
        listActiveGrants: async () => [],
      },
    },
    {
      ...dependencies,
      repository: {
        ...dependencies.repository,
        listActiveGrants: async () => [{
          userId: owner,
          role: "support" as const,
          status: "active" as const,
          scopeId: null,
        }],
      },
    },
    {
      ...dependencies,
      repository: {
        ...dependencies.repository,
        listActiveGrants: async () => [{
          userId: owner,
          role: "admin" as const,
          status: "active" as const,
          scopeId: id,
        }],
      },
    },
  ];

  for (const deps of denied) {
    const list = await listSellerApplicationsForAdmin(
      {},
      deps,
    );

    const detail = await readSellerApplicationForAdmin(
      { applicationId: id },
      deps,
    );

    assert.equal(list.ok, false);
    assert.equal(detail.ok, false);
  }

  assert.equal(reads(), 0);
});

test("admin pagination returns a bounded deterministic cursor", async () => {
  const { application, dependencies } = adminReadSetup();

  const newer = {
    ...application,
    applicationId: "f".repeat(24),
  };

  const older = {
    ...application,
    applicationId: "1".repeat(24),
  };

  const repository = {
    ...dependencies.repository,
    listApplications: async () => [newer, older],
  };

  assert.deepEqual(
    await listSellerApplicationsForAdmin(
      { limit: 1 },
      { ...dependencies, repository },
    ),
    {
      ok: true,
      applications: [newer],
      nextCursor: newer.applicationId,
    },
  );

  assert.deepEqual(
    await listSellerApplicationsForAdmin(
      { before: older.applicationId },
      { ...dependencies, repository },
    ),
    { ok: false, code: "unavailable" },
  );
});

test("admin reads fail closed on private or malformed data", async () => {
  const { application, dependencies } = adminReadSetup();

  for (const row of [
    { ...application, decisionNote: "Private rationale" },
    { ...application, reviewedBy: owner },
    { ...application, status: "draft" },
  ]) {
    const repository = {
      ...dependencies.repository,
      listApplications: async () => [row],
      findReadableApplication: async () => row,
    };

    assert.deepEqual(
      await listSellerApplicationsForAdmin(
        {},
        { ...dependencies, repository },
      ),
      { ok: false, code: "unavailable" },
    );

    assert.deepEqual(
      await readSellerApplicationForAdmin(
        { applicationId: id },
        { ...dependencies, repository },
      ),
      { ok: false, code: "unavailable" },
    );
  }
});

test("admin details safely handle missing records and storage failures", async () => {
  const { dependencies } = adminReadSetup();

  assert.deepEqual(
    await readSellerApplicationForAdmin(
      { applicationId: id },
      {
        ...dependencies,
        repository: {
          ...dependencies.repository,
          findReadableApplication: async () => null,
        },
      },
    ),
    { ok: false, code: "not_found" },
  );

  assert.deepEqual(
    await listSellerApplicationsForAdmin({}, {
      ...dependencies,
      repository: {
        ...dependencies.repository,
        listApplications: async () => {
          throw new Error("Private database error");
        },
      },
    }),
    { ok: false, code: "unavailable" },
  );
});


import {
  readSellerApplicationFeedback,
} from "./seller-application-service";

test("review commands require controlled feedback only for information requests", async () => {
  const { dependencies, counts } = decisionSetup();

  for (const invalid of [
    { ...decisionInput, feedbackCodes: [] },
    { ...decisionInput, feedbackCodes: ["unknown"] },
    {
      ...decisionInput,
      feedbackCodes: [
        "businessNameCorrection",
        "businessNameCorrection",
      ],
    },
    { ...decisionInput, decision: "rejected" },
  ]) {
    assert.deepEqual(
      await decideSellerApplicationReview(invalid, dependencies),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(counts(), { writes: 0, audits: 0 });
});

test("applicant feedback reads enforce ownership and strict safe output", async () => {
  const base = setup().dependencies.repository;

  const row = {
    ownerId: owner,
    applicationId: id,
    updatedAt: timestamp.toISOString(),
    feedbackCodes: ["businessNameCorrection"],
  };

  const repository = {
    connect: base.connect,
    runTransaction: base.runTransaction,
    findAccountStatus: async () => "active",
    findOwnedFeedback: async () => row,
  };

  const dependencies = {
    repository,
    resolveUserId: async () => owner,
  };

  const query = { applicationId: id };

  assert.deepEqual(
    await readSellerApplicationFeedback(query, dependencies),
    {
      ok: true,
      applicationId: id,
      updatedAt: timestamp.toISOString(),
      feedbackCodes: ["businessNameCorrection"],
    },
  );

  assert.deepEqual(
    await readSellerApplicationFeedback(query, {
      ...dependencies,
      resolveUserId: async () => reviewerId,
    }),
    { ok: false, code: "not_found" },
  );

  assert.deepEqual(
    await readSellerApplicationFeedback(query, {
      ...dependencies,
      repository: {
        ...repository,
        findAccountStatus: async () => "suspended",
      },
    }),
    { ok: false, code: "forbidden" },
  );

  assert.deepEqual(
    await readSellerApplicationFeedback(query, {
      ...dependencies,
      repository: {
        ...repository,
        findOwnedFeedback: async () => ({
          ...row,
          decisionNote: "Private reviewer rationale",
        }),
      },
    }),
    { ok: false, code: "unavailable" },
  );
});
