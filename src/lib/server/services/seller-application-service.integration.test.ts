import assert from "node:assert/strict";
import { test, after, afterEach } from "node:test";
import { randomBytes } from "node:crypto";
import mongoose, { Types } from "mongoose";
import { registerSessionAuthority, revokeSessionAuthority } from "../auth/session-authority";
import { SessionAuthority } from "../models/session-authority";
import { SellerApplication } from "../models/seller-application";
import { UserAccount } from "../models/user-account";
import { AuditEvent } from "../models/audit-event";
import { AccessGrant } from "../models/access-grant";
import { fenceActiveAccount, fenceActiveGrant } from "../auth/transactional-authorization";
import { listAdminSellerApplications, readAdminSellerApplication, readLatestSellerApplicationFeedback, readSellerOnboardingProgress } from "./seller-application-service";
import { decideSellerApplicationReview, createSellerReviewDecisionRepository, startSellerApplicationReview, createSellerReviewStartRepository, editSellerApplicationDraft, withdrawSellerApplication, createSellerApplicationMutationRepository, createSellerApplicationServiceRepository, submitSellerApplication, createSellerApplicationDraftRepository, createSellerApplicationDraft, readLatestSellerApplication } from "./seller-application-service";

const bindings = new Map<string, string>();

async function createFixtureAccounts(input: { _id: Types.ObjectId; email: string; status?: string } | { _id: Types.ObjectId; email: string; status?: string }[]) {
  const accounts = Array.isArray(input) ? input : [input];
  await UserAccount.create(accounts);
  await SessionAuthority.init();
  for (const account of accounts) {
    const userId = account._id.toHexString();
    const sessionId = randomBytes(32).toString("hex");
    bindings.set(userId, sessionId);
    assert.equal(await mongoose.connection.transaction(session => registerSessionAuthority(
      userId, sessionId, new Date(Date.now() + 120_000), session,
    )), true);
  }
}

function fixtureIdentity(userId: string) {
  const sessionId = bindings.get(userId);
  assert.ok(sessionId);
  return { userId, sessionId };
}

afterEach(async () => {
  if (!bindings.size) return;
  const users = [...bindings.keys()];
  await SessionAuthority.deleteMany({ userId: { $in: users } });
  await AuditEvent.collection.deleteMany({ targetType: "session_authority", scopeId: { $in: users } });
  bindings.clear();
});

test("seller submission transaction enforces ownership, stale tokens, concurrency and audit rollback", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "Integration test requires MONGODB_URI");
  const parsed = new URL(uri);
  assert.ok(parsed.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) &&
    parsed.pathname === "/manticore_test", "Only loopback manticore_test is allowed");
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  await Promise.all([SellerApplication.init(), UserAccount.init(), AuditEvent.init()]);
  const owner = new Types.ObjectId(), foreign = new Types.ObjectId(), id = new Types.ObjectId();
  const target = id.toHexString();
  const repository = createSellerApplicationServiceRepository();
  const dependencies = { repository, resolveSession: async () => fixtureIdentity(owner.toHexString()) };
  const read = () => SellerApplication.findById(id);
  const auditCount = () => AuditEvent.countDocuments({ targetType: "seller_application", targetId: target });
  try {
    await createFixtureAccounts([
      { _id: owner, email: owner.toHexString() + "@example.test", status: "active" },
      { _id: foreign, email: foreign.toHexString() + "@example.test", status: "active" },
    ]);
    const draft = await SellerApplication.create({
      _id: id, userId: owner, businessName: "Initial business", sellerType: "individual",
    });
    const input = { applicationId: target, expectedUpdatedAt: draft.updatedAt.toISOString(), businessName: "Updated business", sellerType: "business" };
    assert.deepEqual(await submitSellerApplication(input, { ...dependencies, resolveSession: async () => fixtureIdentity(foreign.toHexString()) }),
      { ok: false, code: "not_found" });
    await UserAccount.updateOne({ _id: owner }, { $set: { status: "suspended" } });
    assert.deepEqual(await submitSellerApplication(input, dependencies), { ok: false, code: "forbidden" });
    await UserAccount.updateOne({ _id: owner }, { $set: { status: "active" } });
    const failure = await submitSellerApplication(input, {
      ...dependencies, repository: { ...repository, appendSubmissionAudit: async () => { throw new Error("Injected failure"); } },
    });
    assert.deepEqual(failure, { ok: false, code: "unavailable" });
    assert.equal((await read())?.status, "draft");
    assert.equal((await read())?.updatedAt.toISOString(), input.expectedUpdatedAt);
    assert.equal(await auditCount(), 0);
    const results = await Promise.all([submitSellerApplication(input, dependencies), submitSellerApplication(input, dependencies)]);
    assert.equal(results.filter((result) => result.ok).length, 1);
    assert.equal(results.filter((result) => !result.ok && result.code === "conflict").length, 1);
    const submitted = await read();
    assert.equal(submitted?.status, "submitted");
    assert.equal(submitted?.businessName, input.businessName);
    assert.equal(submitted?.applicationVersion, 1);
    assert.equal(await auditCount(), 1);
    assert.equal((await AuditEvent.findOne({ targetId: target }))?.actorUserId.toString(), owner.toHexString());
    // Simulate a later separately governed review transition to test resubmission and stale-token ABA denial.
    const reviewedAt = new Date(Math.max(Date.now(), (submitted?.updatedAt.getTime() ?? 0) + 1));
    await SellerApplication.updateOne({ _id: id }, {
      $set: { status: "needsInformation", reviewedBy: foreign, reviewedAt, decisionNote: "More evidence required", updatedAt: reviewedAt },
    }, { timestamps: false });
    assert.deepEqual(await submitSellerApplication(input, dependencies), { ok: false, code: "conflict" });
    const resubmitted = await submitSellerApplication({ ...input, expectedUpdatedAt: reviewedAt.toISOString() }, dependencies);
    assert.equal(resubmitted.ok, true);
    const final = await read();
    assert.equal(final?.status, "submitted");
    assert.equal(final?.reviewedBy, null);
    assert.equal(final?.reviewedAt, null);
    assert.equal(final?.decisionNote, null);
    assert.equal(final?.sellerProfileId, null);
    assert.equal(final?.applicationVersion, 1);
    assert.equal(await auditCount(), 2);
    const identity = fixtureIdentity(owner.toHexString());
    assert.equal(await repository.runTransaction(session => revokeSessionAuthority(
      identity.userId, identity.sessionId, { kind: "user", identity }, session,
    )), true);
    assert.deepEqual(await readLatestSellerApplication({ resolveSession: dependencies.resolveSession }), { ok: false, code: "forbidden" });
    assert.deepEqual(await withdrawSellerApplication({
      applicationId: target, expectedUpdatedAt: final!.updatedAt.toISOString(),
    }, { resolveSession: dependencies.resolveSession }), { ok: false, code: "forbidden" });
    assert.equal(await auditCount(), 2);
  } finally {
    await AuditEvent.collection.deleteMany({ targetType: "seller_application", targetId: target });
    await SellerApplication.collection.deleteOne({ _id: id });
    await UserAccount.collection.deleteMany({ _id: { $in: [owner, foreign] } });
  }
});

after(async () => { if (mongoose.connection.readyState !== 0) await mongoose.disconnect(); });


test("draft creation, retrieval, version allocation and audit are isolated and transactional", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "Integration test requires MONGODB_URI");
  const parsed = new URL(uri);
  assert.ok(parsed.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) &&
    parsed.pathname === "/manticore_test", "Only loopback manticore_test is allowed");
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  await Promise.all([SellerApplication.init(), UserAccount.init(), AuditEvent.init()]);
  const owner = new Types.ObjectId(), foreign = new Types.ObjectId();
  const ownerId = owner.toHexString();
  const repository = createSellerApplicationDraftRepository();
  const deps = { repository, resolveSession: async () => fixtureIdentity(ownerId) };
  const input = { businessName: "Test seller", sellerType: "business" };
  const count = () => SellerApplication.countDocuments({ userId: owner });
  const audits = () => AuditEvent.countDocuments({ actorUserId: owner, action: "seller.application.draft_created" });
  try {
    await createFixtureAccounts([
      { _id: owner, email: ownerId + "@example.test", status: "active" },
      { _id: foreign, email: foreign.toHexString() + "@example.test", status: "active" },
    ]);
    assert.deepEqual(await readLatestSellerApplication(deps), { ok: true, application: null });
    assert.deepEqual(await createSellerApplicationDraft(input, {
      ...deps, repository: { ...repository, appendDraftAudit: async () => { throw new Error("Injected audit failure"); } },
    }), { ok: false, code: "unavailable" });
    assert.equal(await count(), 0); assert.equal(await audits(), 0);
    const results = await Promise.all([createSellerApplicationDraft(input, deps), createSellerApplicationDraft(input, deps)]);
    assert.equal(results.filter(r => r.ok).length, 1);
    assert.equal(results.filter(r => !r.ok && r.code === "conflict").length, 1);
    assert.equal(await count(), 1); assert.equal(await audits(), 1);
    const first = await readLatestSellerApplication(deps);
    assert.ok(first.ok && first.application);
    assert.equal(first.application.applicationVersion, 1);
    assert.equal(first.application.status, "draft");
    assert.deepEqual(Object.keys(first.application).sort(),
      ["applicationId", "applicationVersion", "businessName", "sellerType", "status", "updatedAt", "submittedAt"].sort());
    assert.deepEqual(await readLatestSellerApplication({ ...deps, resolveSession: async () => fixtureIdentity(foreign.toHexString()) }),
      { ok: true, application: null });
    await UserAccount.updateOne({ _id: owner }, { $set: { status: "closed" } });
    assert.deepEqual(await readLatestSellerApplication(deps), { ok: false, code: "forbidden" });
    assert.deepEqual(await createSellerApplicationDraft(input, deps), { ok: false, code: "forbidden" });
    await UserAccount.updateOne({ _id: owner }, { $set: { status: "active" } });
    const id = first.application.applicationId;
    // Test fixture only; actual withdrawal/review transitions are separate approved services.
    const time = new Date();
    await SellerApplication.updateOne({ _id: id }, { $set: { status: "rejected", submittedAt: time,
      reviewedBy: foreign, reviewedAt: time, decisionNote: "Private review evidence" } });
    const rejected = await readLatestSellerApplication(deps);
    assert.ok(rejected.ok && rejected.application);
    assert.equal(rejected.application.status, "rejected");
    assert.equal("decisionNote" in rejected.application, false);
    assert.deepEqual(await createSellerApplicationDraft(input, deps), { ok: false, code: "conflict" });
    await SellerApplication.updateOne({ _id: id }, { $set: { status: "approved", sellerProfileId: new Types.ObjectId(), decisionNote: null } });
    assert.deepEqual(await createSellerApplicationDraft(input, deps), { ok: false, code: "conflict" });
    await SellerApplication.updateOne({ _id: id }, { $set: { status: "withdrawn", sellerProfileId: null,
      reviewedBy: null, reviewedAt: null, decisionNote: null } });
    const second = await createSellerApplicationDraft(input, deps);
    assert.ok(second.ok && second.application);
    assert.equal(second.application.applicationVersion, 2);
    assert.notEqual(second.application.applicationId, id);
    assert.equal(await count(), 2); assert.equal(await audits(), 2);
    assert.equal((await SellerApplication.findById(id))?.status, "withdrawn");
    assert.deepEqual(await readLatestSellerApplication(deps), second);
  } finally {
    await AuditEvent.collection.deleteMany({ actorUserId: owner, action: "seller.application.draft_created" });
    await SellerApplication.collection.deleteMany({ userId: owner });
    await UserAccount.collection.deleteMany({ _id: { $in: [owner, foreign] } });
  }
});


test("draft edit and submitted withdrawal are transactional and reject concurrent stale writers", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri);
  const parsed = new URL(uri);
  assert.ok(parsed.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) && parsed.pathname === "/manticore_test");
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  await Promise.all([SellerApplication.init(), UserAccount.init(), AuditEvent.init()]);
  const owner = new Types.ObjectId(), foreign = new Types.ObjectId(), id = new Types.ObjectId();
  const target = id.toHexString();
  const repository = createSellerApplicationMutationRepository();
  const deps = { repository, resolveSession: async () => fixtureIdentity(owner.toHexString()) };
  const audits = () => AuditEvent.countDocuments({ targetId: target });
  try {
    await createFixtureAccounts([
      { _id: owner, email: owner.toHexString() + "@example.test", status: "active" },
      { _id: foreign, email: foreign.toHexString() + "@example.test", status: "active" },
    ]);
    const draft = await SellerApplication.create({ _id: id, userId: owner, businessName: "Initial shop", sellerType: "business" });
    const input = { applicationId: target, expectedUpdatedAt: draft.updatedAt.toISOString(), businessName: "Saved shop", sellerType: "business" };
    assert.deepEqual(await editSellerApplicationDraft(input, { ...deps, resolveSession: async () => fixtureIdentity(foreign.toHexString()) }), { ok: false, code: "not_found" });
    const failing = { ...deps, repository: { ...repository, appendMutationAudit: async () => { throw new Error("Injected failure"); } } };
    assert.deepEqual(await editSellerApplicationDraft(input, failing), { ok: false, code: "unavailable" });
    assert.equal((await SellerApplication.findById(id))?.businessName, "Initial shop");
    assert.equal(await audits(), 0);
    const edits = await Promise.all([editSellerApplicationDraft(input, deps), editSellerApplicationDraft(input, deps)]);
    assert.equal(edits.filter(r => r.ok).length, 1);
    assert.equal(edits.filter(r => !r.ok && r.code === "conflict").length, 1);
    const saved = await SellerApplication.findById(id);
    assert.equal(saved?.businessName, "Saved shop"); assert.ok(saved);
    const submission = await submitSellerApplication({ ...input, expectedUpdatedAt: saved.updatedAt.toISOString() }, { resolveSession: deps.resolveSession });
    assert.ok(submission.ok);
    const withdrawal = { applicationId: target, expectedUpdatedAt: submission.updatedAt };
    assert.deepEqual(await withdrawSellerApplication(withdrawal, failing), { ok: false, code: "unavailable" });
    assert.equal((await SellerApplication.findById(id))?.status, "submitted");
    assert.equal(await audits(), 2);
    const withdrawals = await Promise.all([withdrawSellerApplication(withdrawal, deps), withdrawSellerApplication(withdrawal, deps)]);
    assert.equal(withdrawals.filter(r => r.ok).length, 1);
    assert.equal(withdrawals.filter(r => !r.ok && r.code === "conflict").length, 1);
    const final = await SellerApplication.findById(id);
    assert.equal(final?.status, "withdrawn"); assert.equal(final?.applicationVersion, 1);
    assert.ok(final?.submittedAt); assert.equal(await audits(), 3);
  } finally {
    await AuditEvent.collection.deleteMany({ targetId: target });
    await SellerApplication.collection.deleteOne({ _id: id });
    await UserAccount.collection.deleteMany({ _id: { $in: [owner, foreign] } });
  }
});


test("review start requires active platform admin and atomically races applicant withdrawal", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "Integration test requires MONGODB_URI");
  const parsed = new URL(uri);
  assert.ok(parsed.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) &&
    parsed.pathname === "/manticore_test", "Only loopback manticore_test is allowed");
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  await Promise.all([SellerApplication.init(), UserAccount.init(), AccessGrant.init(), AuditEvent.init()]);
  const owner = new Types.ObjectId(), reviewer = new Types.ObjectId(), id = new Types.ObjectId();
  const target = id.toHexString(), reviewerId = reviewer.toHexString();
  const repository = createSellerReviewStartRepository();
  const deps = { repository, resolveSession: async () => fixtureIdentity(reviewerId) };
  const read = () => SellerApplication.findById(id);
  const auditCount = () => AuditEvent.countDocuments({ targetType: "seller_application", targetId: target });
  try {
    await createFixtureAccounts([
      { _id: owner, email: owner.toHexString() + "@example.test", status: "active" },
      { _id: reviewer, email: reviewerId + "@example.test", status: "active" },
    ]);
    const app = await SellerApplication.create({
      _id: id, userId: owner, businessName: "Review fixture", sellerType: "business",
      status: "submitted", submittedAt: new Date(),
    });
    const input = { applicationId: target, expectedUpdatedAt: app.updatedAt.toISOString() };
    assert.deepEqual(await startSellerApplicationReview(input, deps), { ok: false, code: "forbidden" });
    await AccessGrant.create({ userId: reviewer, role: "support", grantedBy: owner });
    assert.deepEqual(await startSellerApplicationReview(input, deps), { ok: false, code: "forbidden" });
    const grant = await AccessGrant.create({ userId: reviewer, role: "admin", grantedBy: owner });
    await UserAccount.updateOne({ _id: reviewer }, { $set: { status: "suspended" } });
    assert.deepEqual(await startSellerApplicationReview(input, deps), { ok: false, code: "forbidden" });
    await UserAccount.updateOne({ _id: reviewer }, { $set: { status: "active" } });
    await AccessGrant.updateOne({ _id: grant._id }, { $set: { status: "revoked", revokedBy: owner, revokedAt: new Date() } });
    assert.deepEqual(await startSellerApplicationReview(input, deps), { ok: false, code: "forbidden" });
    await AccessGrant.create({ userId: reviewer, role: "admin", grantedBy: owner });
    assert.deepEqual(await startSellerApplicationReview(input, {
      ...deps, repository: { ...repository, appendReviewStartAudit: async () => { throw new Error("Injected audit failure"); } },
    }), { ok: false, code: "unavailable" });
    assert.equal((await read())?.status, "submitted");
    assert.equal((await read())?.updatedAt.toISOString(), input.expectedUpdatedAt);
    assert.equal(await auditCount(), 0);
    const [started, withdrawn] = await Promise.all([
      startSellerApplicationReview(input, deps),
      withdrawSellerApplication(input, { resolveSession: async () => fixtureIdentity(owner.toHexString()) }),
    ]);
    assert.equal(Number(started.ok) + Number(withdrawn.ok), 1);
    const loser = started.ok ? withdrawn : started;
    assert.deepEqual(loser, { ok: false, code: "conflict" });
    const final = await read();
    assert.equal(final?.status, started.ok ? "underReview" : "withdrawn");
    assert.equal(final?.reviewedBy, null);
    assert.equal(final?.reviewedAt, null);
    assert.equal(final?.sellerProfileId, null);
    assert.ok((final?.updatedAt.getTime() ?? 0) > Date.parse(input.expectedUpdatedAt));
    assert.equal(await auditCount(), 1);
    const audit = await AuditEvent.findOne({ targetType: "seller_application", targetId: target });
    assert.equal(audit?.actorUserId.toString(), started.ok ? reviewerId : owner.toHexString());
    assert.equal(audit?.action, started.ok ? "seller.application.review_started" : "seller.application.withdrawn");
    assert.deepEqual(await startSellerApplicationReview(input, deps), { ok: false, code: "conflict" });
  } finally {
    await AuditEvent.collection.deleteMany({ targetType: "seller_application", targetId: target });
    await SellerApplication.collection.deleteOne({ _id: id });
    await AccessGrant.collection.deleteMany({ userId: reviewer });
    await UserAccount.collection.deleteMany({ _id: { $in: [owner, reviewer] } });
  }
});


test("review decisions retain private rationale through resubmission and reject conflicting decisions atomically", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "Integration test requires MONGODB_URI");
  const parsed = new URL(uri);
  assert.ok(parsed.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) &&
    parsed.pathname === "/manticore_test", "Only loopback manticore_test is allowed");
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  await Promise.all([SellerApplication.init(), UserAccount.init(), AccessGrant.init(), AuditEvent.init()]);
  const owner = new Types.ObjectId(), reviewer = new Types.ObjectId(), id = new Types.ObjectId();
  const target = id.toHexString(), reviewerId = reviewer.toHexString(), ownerId = owner.toHexString();
  const repository = createSellerReviewDecisionRepository();
  const deps = { repository, resolveSession: async () => fixtureIdentity(reviewerId) };
  const startDeps = { repository: createSellerReviewStartRepository(), resolveSession: deps.resolveSession };
  const applicant = { resolveSession: async () => fixtureIdentity(ownerId) };
  const auditFilter = { targetType: "seller_application", targetId: target };
  try {
    await createFixtureAccounts([
      { _id: owner, email: ownerId + "@example.test", status: "active" },
      { _id: reviewer, email: reviewerId + "@example.test", status: "active" },
    ]);
    const app = await SellerApplication.create({
      _id: id, userId: owner, businessName: "Review history fixture", sellerType: "business",
      status: "underReview", submittedAt: new Date(),
    });
    const input = { applicationId: target, expectedUpdatedAt: app.updatedAt.toISOString(),
      decision: "needsInformation", decisionNote: "Additional business evidence required" };
    assert.deepEqual(await decideSellerApplicationReview(input, deps), { ok: false, code: "forbidden" });
    await AccessGrant.create({ userId: reviewer, role: "admin", grantedBy: owner });
    await AccessGrant.create({ userId: owner, role: "admin", grantedBy: reviewer });
    assert.deepEqual(await decideSellerApplicationReview(input, applicant), { ok: false, code: "forbidden" });
    assert.deepEqual(await decideSellerApplicationReview(input, {
      ...deps, repository: { ...repository, appendDecisionAudit: async () => { throw new Error("Injected audit failure"); } },
    }), { ok: false, code: "unavailable" });
    assert.equal((await SellerApplication.findById(id))?.status, "underReview");
    assert.equal((await SellerApplication.findById(id))?.updatedAt.toISOString(), input.expectedUpdatedAt);
    assert.equal(await AuditEvent.countDocuments(auditFilter), 0);
    const first = await decideSellerApplicationReview(input, deps);
    assert.ok(first.ok);
    assert.equal(first.status, "needsInformation");
    assert.equal((await SellerApplication.findById(id))?.reviewedBy.toString(), reviewerId);
    assert.equal((await SellerApplication.findById(id))?.reviewedAt.toISOString(), first.updatedAt);
    const ownView = await readLatestSellerApplication(applicant);
    assert.ok(ownView.ok && ownView.application);
    assert.equal(ownView.application.status, "needsInformation");
    assert.equal("decisionNote" in ownView.application, false);
    assert.equal("reviewedBy" in ownView.application, false);
    assert.deepEqual(await readLatestSellerApplicationFeedback(applicant),
      { ok: true, feedback: "more_information_requested" });
    assert.deepEqual(await readSellerOnboardingProgress(applicant), {
      ok: true, application: ownView.application, nextStep: "update_and_resubmit", feedback: "more_information_requested",
      history: [{ kind: "information_requested", occurredAt: (await AuditEvent.findOne({
        targetId: target, action: "seller.application.information_requested",
      }).orFail()).createdAt.toISOString() }], hasMoreHistory: false,
    });
    assert.deepEqual(await readSellerOnboardingProgress({ resolveSession: deps.resolveSession }), {
      ok: true, application: null, nextStep: "start_new_draft", feedback: null, history: [], hasMoreHistory: false,
    });
    assert.deepEqual(await readLatestSellerApplicationFeedback({ resolveSession: deps.resolveSession }),
      { ok: true, feedback: null });
    const resubmitted = await submitSellerApplication({
      applicationId: target, expectedUpdatedAt: first.updatedAt, businessName: "Updated business", sellerType: "business",
    }, applicant);
    assert.ok(resubmitted.ok);
    assert.deepEqual(await readLatestSellerApplicationFeedback(applicant), { ok: true, feedback: null });
    const progress = await readSellerOnboardingProgress(applicant);
    assert.ok(progress.ok);
    assert.equal(progress.nextStep, "await_review");
    assert.equal(progress.application?.updatedAt, resubmitted.updatedAt);
    assert.equal(progress.feedback, null);
    assert.equal((await SellerApplication.findById(id))?.decisionNote, null);
    assert.equal((await AuditEvent.findOne({ ...auditFilter, action: "seller.application.information_requested" }))?.reason, input.decisionNote);
    const started = await startSellerApplicationReview({ applicationId: target, expectedUpdatedAt: resubmitted.updatedAt }, startDeps);
    assert.ok(started.ok);
    const next = { ...input, expectedUpdatedAt: started.updatedAt };
    const results = await Promise.all([decideSellerApplicationReview(next, deps),
      decideSellerApplicationReview({ ...next, decision: "rejected", decisionNote: "Evidence does not meet review criteria" }, deps)]);
    assert.equal(results.filter(result => result.ok).length, 1);
    assert.equal(results.filter(result => !result.ok && result.code === "conflict").length, 1);
    const final = await SellerApplication.findById(id);
    const winner = results.find(result => result.ok);
    assert.ok(winner?.ok);
    assert.equal(final?.status, winner.status);
    assert.equal(final?.sellerProfileId, null);
    assert.equal(await AuditEvent.countDocuments(auditFilter), 4);
    assert.equal(await AccessGrant.countDocuments({ userId: owner }), 1);
    assert.equal(await AccessGrant.countDocuments({ userId: owner, role: "seller" }), 0);
  } finally {
    await AuditEvent.collection.deleteMany(auditFilter);
    await SellerApplication.collection.deleteOne({ _id: id });
    await AccessGrant.collection.deleteMany({ userId: { $in: [owner, reviewer] } });
    await UserAccount.collection.deleteMany({ _id: { $in: [owner, reviewer] } });
  }
});

test("seller administration reads bounded submitted data only for active unscoped administrators", async () => {
  const uri = new URL(process.env.MONGODB_URI ?? "");
  assert.ok(uri.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(uri.hostname) &&
    uri.pathname === "/manticore_test", "Only loopback manticore_test is allowed");
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  await Promise.all([SellerApplication.init(), UserAccount.init(), AccessGrant.init()]);
  const reviewer = new Types.ObjectId();
  const owner = new Types.ObjectId();
  const peers = Array.from({ length: 22 }, () => new Types.ObjectId());
  const businessName = "Queue [literal] " + owner.toHexString();
  const submittedAt = new Date();
  const dependencies = { resolveSession: async () => fixtureIdentity(reviewer.toHexString()) };
  const query = { search: businessName.toLowerCase() };
  try {
    await createFixtureAccounts({ _id: reviewer, email: reviewer.toHexString() + "@example.test", status: "active" });
    assert.deepEqual(await listAdminSellerApplications(query, { resolveSession: async () => null }),
      { ok: false, code: "unauthenticated" });
    assert.deepEqual(await listAdminSellerApplications(query, dependencies), { ok: false, code: "forbidden" });
    const grant = await AccessGrant.create({ userId: reviewer, role: "admin", grantedBy: owner });
    assert.deepEqual(await listAdminSellerApplications(query, {
      resolveSession: async () => ({ userId: reviewer.toHexString(), sessionId: randomBytes(32).toString("hex") }),
    }), { ok: false, code: "forbidden" });
    await UserAccount.updateOne({ _id: reviewer }, { $set: { status: "suspended" } });
    assert.deepEqual(await listAdminSellerApplications(query, dependencies), { ok: false, code: "forbidden" });
    await UserAccount.updateOne({ _id: reviewer }, { $set: { status: "active" } });
    await AccessGrant.collection.updateOne({ _id: grant._id }, { $set: { scopeId: owner } });
    assert.deepEqual(await listAdminSellerApplications(query, dependencies), { ok: false, code: "forbidden" });
    await AccessGrant.collection.updateOne({ _id: grant._id }, { $set: { scopeId: null } });
    await SellerApplication.create([
      { userId: owner, businessName, sellerType: "business", status: "withdrawn", submittedAt },
      { userId: owner, businessName, sellerType: "business", status: "rejected", submittedAt,
        applicationVersion: 2, reviewedAt: submittedAt, reviewedBy: reviewer, decisionNote: "Confidential fixture note" },
      ...peers.map((userId, index) => ({
        userId, businessName, sellerType: "business", status: index === 0 ? "draft" : "submitted",
        submittedAt: index === 0 ? null : submittedAt,
      })),
    ]);
    const rejected = await SellerApplication.findOne({ userId: owner, status: "rejected" }).orFail();
    const draft = await SellerApplication.findOne({ userId: peers[0] }).orFail();
    const expected = (await SellerApplication.find({ businessName, status: { $ne: "draft" } }))
      .map(record => record._id.toString()).sort().reverse();
    assert.deepEqual(await listAdminSellerApplications({ page: 101 }, dependencies), { ok: false, code: "invalid" });
    assert.deepEqual(await listAdminSellerApplications({ status: "draft" }, dependencies), { ok: false, code: "invalid" });
    assert.deepEqual(await listAdminSellerApplications({ search: "x".repeat(65) }, dependencies), { ok: false, code: "invalid" });
    const first = await listAdminSellerApplications(query, dependencies);
    const second = await listAdminSellerApplications({ ...query, page: 2 }, dependencies);
    assert.ok(first.ok && second.ok);
    assert.equal(first.hasNext, true);
    assert.equal(second.hasNext, false);
    assert.deepEqual([...first.applications, ...second.applications].map(row => row.applicationId), expected);
    const filtered = await listAdminSellerApplications({ ...query, status: "rejected" }, dependencies);
    assert.ok(filtered.ok);
    assert.deepEqual(filtered.applications.map(row => row.applicationId), [rejected._id.toString()]);
    const exact = await listAdminSellerApplications({ search: rejected._id.toString().toUpperCase() }, dependencies);
    assert.ok(exact.ok);
    assert.deepEqual(exact.applications, filtered.applications);
    assert.deepEqual(await readAdminSellerApplication(draft._id.toString(), dependencies), { ok: false, code: "not_found" });
    const detail = await readAdminSellerApplication(rejected._id.toString(), dependencies);
    assert.ok(detail.ok);
    assert.equal(detail.application.applicationVersion, 2);
    assert.equal(detail.application.updatedAt, rejected.updatedAt.toISOString());
    assert.deepEqual(detail.priorVersions.map(row => row.status), ["withdrawn"]);
    for (const key of ["decisionNote", "reviewedBy", "userId", "sellerProfileId"]) {
      assert.equal(key in detail.application, false);
    }
    await SellerApplication.collection.updateOne({ _id: rejected._id }, { $set: { submittedAt: "invalid date" } });
    assert.deepEqual(await readAdminSellerApplication(rejected._id.toString(), dependencies), { ok: false, code: "unavailable" });
    await AccessGrant.updateOne({ _id: grant._id }, {
      $set: { status: "revoked", revokedBy: owner, revokedAt: new Date() },
    });
    assert.deepEqual(await readAdminSellerApplication(rejected._id.toString(), dependencies), { ok: false, code: "forbidden" });
  } finally {
    await SellerApplication.collection.deleteMany({ userId: { $in: [owner, ...peers] } });
    await AccessGrant.collection.deleteMany({ userId: reviewer });
    await UserAccount.collection.deleteOne({ _id: reviewer });
  }
});

test("a stale authorization snapshot cannot commit after account or grant revocation", async () => {
  const uri = new URL(process.env.MONGODB_URI ?? "");
  assert.ok(uri.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(uri.hostname) &&
    uri.pathname === "/manticore_test", "Only loopback manticore_test is allowed");
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  await Promise.all([SellerApplication.init(), UserAccount.init(), AccessGrant.init(), AuditEvent.init()]);
  const [reviewer, owner, app, shop] = Array.from({ length: 4 }, () => new Types.ObjectId());
  const reviewerId = reviewer.toHexString();
  const appId = app.toHexString();
  const repository = createSellerReviewStartRepository();
  const audit = { targetType: "seller_application", targetId: appId };
  try {
    await createFixtureAccounts({ _id: reviewer, email: reviewerId + "@example.test" });
    const grant = await AccessGrant.create({ userId: reviewer, role: "admin", grantedBy: owner });
    const seller = await AccessGrant.create({ userId: reviewer, role: "seller", scopeId: shop, grantedBy: owner });
    const application = await SellerApplication.create({
      _id: app, userId: owner, businessName: "Revocation race fixture", sellerType: "business",
      status: "submitted", submittedAt: new Date(),
    });
    const revoke = { status: "revoked", revokedAt: new Date(), revokedBy: owner };
    const originalToken = (await UserAccount.findById(reviewer).select("+authorizationWriteToken"))?.authorizationWriteToken;
    const cases = [
      async () => { await UserAccount.updateOne({ _id: reviewer }, { $set: { status: "suspended" } }); },
      async () => { await UserAccount.updateOne({ _id: reviewer }, { $set: { status: "closed" } }); },
      async () => { await AccessGrant.updateOne({ _id: grant._id }, { $set: revoke }); },
    ];
    for (const invalidate of cases) {
      let attempts = 0;
      const result = await startSellerApplicationReview({
        applicationId: appId, expectedUpdatedAt: application.updatedAt.toISOString(),
      }, {
        resolveSession: async () => fixtureIdentity(reviewerId),
        repository: {
          ...repository,
          async runTransaction(work) {
            return repository.runTransaction(async session => {
              if (++attempts === 1) {
                await UserAccount.findById(reviewer).session(session).orFail();
                await AccessGrant.findById(grant._id).session(session).orFail();
                await invalidate();
              }
              return work(session);
            });
          },
        },
      });
      assert.deepEqual(result, { ok: false, code: "forbidden" });
      assert.ok(attempts >= 2);
      assert.equal((await SellerApplication.findById(app))?.status, "submitted");
      assert.equal(await AuditEvent.countDocuments(audit), 0);
      assert.equal((await UserAccount.findById(reviewer).select("+authorizationWriteToken"))?.authorizationWriteToken, originalToken);
      await UserAccount.updateOne({ _id: reviewer }, { $set: { status: "active" } });
    }
    let attempts = 0;
    const sellerGrant = await repository.runTransaction(async session => {
      if (++attempts === 1) {
        await AccessGrant.findById(seller._id).session(session).orFail();
        await AccessGrant.updateOne({ _id: seller._id }, { $set: revoke });
      }
      assert.equal(await fenceActiveAccount(reviewerId, session), "active");
      return fenceActiveGrant(reviewerId, { role: "seller", scopeId: shop.toHexString() }, session);
    });
    assert.deepEqual(sellerGrant, []);
    assert.ok(attempts >= 2);
  } finally {
    await AuditEvent.collection.deleteMany(audit);
    await SellerApplication.collection.deleteOne({ _id: app });
    await AccessGrant.collection.deleteMany({ userId: reviewer });
    await UserAccount.collection.deleteOne({ _id: reviewer });
  }
});
