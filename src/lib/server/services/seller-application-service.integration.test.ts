import assert from "node:assert/strict";
import { test, after } from "node:test";
import mongoose, { Types } from "mongoose";
import { SellerApplication } from "../models/seller-application";
import { UserAccount } from "../models/user-account";
import { AuditEvent } from "../models/audit-event";
import { AccessGrant } from "../models/access-grant";
import { decideSellerApplicationReview, createSellerReviewDecisionRepository, startSellerApplicationReview, createSellerReviewStartRepository, editSellerApplicationDraft, withdrawSellerApplication, createSellerApplicationMutationRepository, createSellerApplicationServiceRepository, submitSellerApplication, createSellerApplicationDraftRepository, createSellerApplicationDraft, readLatestSellerApplication } from "./seller-application-service";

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
  const dependencies = { repository, resolveUserId: async () => owner.toHexString() };
  const read = () => SellerApplication.findById(id);
  const auditCount = () => AuditEvent.countDocuments({ targetType: "seller_application", targetId: target });
  try {
    await UserAccount.create([
      { _id: owner, email: owner.toHexString() + "@example.test", status: "active" },
      { _id: foreign, email: foreign.toHexString() + "@example.test", status: "active" },
    ]);
    const draft = await SellerApplication.create({
      _id: id, userId: owner, businessName: "Initial business", sellerType: "individual",
    });
    const input = { applicationId: target, expectedUpdatedAt: draft.updatedAt.toISOString(), businessName: "Updated business", sellerType: "business" };
    assert.deepEqual(await submitSellerApplication(input, { ...dependencies, resolveUserId: async () => foreign.toHexString() }),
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
  const deps = { repository, resolveUserId: async () => ownerId };
  const input = { businessName: "Test seller", sellerType: "business" };
  const count = () => SellerApplication.countDocuments({ userId: owner });
  const audits = () => AuditEvent.countDocuments({ actorUserId: owner, action: "seller.application.draft_created" });
  try {
    await UserAccount.create([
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
    assert.deepEqual(await readLatestSellerApplication({ ...deps, resolveUserId: async () => foreign.toHexString() }),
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
  const deps = { repository, resolveUserId: async () => owner.toHexString() };
  const audits = () => AuditEvent.countDocuments({ targetId: target });
  try {
    await UserAccount.create([
      { _id: owner, email: owner.toHexString() + "@example.test", status: "active" },
      { _id: foreign, email: foreign.toHexString() + "@example.test", status: "active" },
    ]);
    const draft = await SellerApplication.create({ _id: id, userId: owner, businessName: "Initial shop", sellerType: "business" });
    const input = { applicationId: target, expectedUpdatedAt: draft.updatedAt.toISOString(), businessName: "Saved shop", sellerType: "business" };
    assert.deepEqual(await editSellerApplicationDraft(input, { ...deps, resolveUserId: async () => foreign.toHexString() }), { ok: false, code: "not_found" });
    const failing = { ...deps, repository: { ...repository, appendMutationAudit: async () => { throw new Error("Injected failure"); } } };
    assert.deepEqual(await editSellerApplicationDraft(input, failing), { ok: false, code: "unavailable" });
    assert.equal((await SellerApplication.findById(id))?.businessName, "Initial shop");
    assert.equal(await audits(), 0);
    const edits = await Promise.all([editSellerApplicationDraft(input, deps), editSellerApplicationDraft(input, deps)]);
    assert.equal(edits.filter(r => r.ok).length, 1);
    assert.equal(edits.filter(r => !r.ok && r.code === "conflict").length, 1);
    const saved = await SellerApplication.findById(id);
    assert.equal(saved?.businessName, "Saved shop"); assert.ok(saved);
    const submission = await submitSellerApplication({ ...input, expectedUpdatedAt: saved.updatedAt.toISOString() }, { resolveUserId: deps.resolveUserId });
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
  const deps = { repository, resolveUserId: async () => reviewerId };
  const read = () => SellerApplication.findById(id);
  const auditCount = () => AuditEvent.countDocuments({ targetType: "seller_application", targetId: target });
  try {
    await UserAccount.create([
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
      withdrawSellerApplication(input, { resolveUserId: async () => owner.toHexString() }),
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
  const deps = { repository, resolveUserId: async () => reviewerId };
  const applicant = { resolveUserId: async () => ownerId };
  const auditFilter = { targetType: "seller_application", targetId: target };
  try {
    await UserAccount.create([
      { _id: owner, email: ownerId + "@example.test", status: "active" },
      { _id: reviewer, email: reviewerId + "@example.test", status: "active" },
    ]);
    const app = await SellerApplication.create({
      _id: id, userId: owner, businessName: "Review history fixture", sellerType: "business",
      status: "underReview", submittedAt: new Date(),
    });
    const input = { applicationId: target, expectedUpdatedAt: app.updatedAt.toISOString(),
      decision: "needsInformation", feedbackCodes: ["businessNameCorrection"], decisionNote: "Additional business evidence required" };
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

    const feedback = await readSellerApplicationFeedback(
      { applicationId: target }, applicant,
    );

    assert.deepEqual(feedback, {
      ok: true,
      applicationId: target,
      updatedAt: first.updatedAt,
      feedbackCodes: ["businessNameCorrection"],
    });

    assert.deepEqual(await readSellerApplicationFeedback(
      { applicationId: target },
      { resolveUserId: deps.resolveUserId },
    ), { ok: false, code: "not_found" });

    assert.deepEqual(
      Array.from((await SellerApplication.findById(id))?.applicantFeedbackCodes ?? []),
      ["businessNameCorrection"],
    );
    assert.equal((await SellerApplication.findById(id))?.reviewedBy.toString(), reviewerId);
    assert.equal((await SellerApplication.findById(id))?.reviewedAt.toISOString(), first.updatedAt);
    const ownView = await readLatestSellerApplication(applicant);
    assert.ok(ownView.ok && ownView.application);
    assert.equal(ownView.application.status, "needsInformation");
    assert.equal("decisionNote" in ownView.application, false);
    assert.equal("reviewedBy" in ownView.application, false);
    const resubmitted = await submitSellerApplication({
      applicationId: target, expectedUpdatedAt: first.updatedAt, businessName: "Updated business", sellerType: "business",
    }, applicant);
    assert.ok(resubmitted.ok);
    assert.equal((await SellerApplication.findById(id))?.decisionNote, null);

    assert.deepEqual(
      Array.from((await SellerApplication.findById(id))?.applicantFeedbackCodes ?? []),
      [],
    );

    assert.deepEqual(await readSellerApplicationFeedback(
      { applicationId: target }, applicant,
    ), { ok: false, code: "not_found" });

    const history = await AuditEvent.findOne({
      ...auditFilter,
      action: "seller.application.information_requested",
    });

    assert.deepEqual(
      Array.from(history?.sellerFeedbackCodes ?? []),
      ["businessNameCorrection"],
    );
    assert.equal((await AuditEvent.findOne({ ...auditFilter, action: "seller.application.information_requested" }))?.reason, input.decisionNote);
    const started = await startSellerApplicationReview(
      { applicationId: target, expectedUpdatedAt: resubmitted.updatedAt },
      { repository: createSellerReviewStartRepository(), resolveUserId: deps.resolveUserId },
    );
    assert.ok(started.ok, JSON.stringify(started));
    const next = { ...input, expectedUpdatedAt: started.updatedAt };
    const results = await Promise.all([decideSellerApplicationReview(next, deps),
      decideSellerApplicationReview({ ...next, decision: "rejected", feedbackCodes: [], decisionNote: "Evidence does not meet review criteria" }, deps)]);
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


import {
  listSellerApplicationsForAdmin,
  readSellerApplicationForAdmin,
} from "./seller-application-service";

test("administrator application reads enforce authorization, privacy and cursor pagination in MongoDB", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "Integration test requires MONGODB_URI");

  const parsed = new URL(uri);

  assert.ok(
    parsed.protocol === "mongodb:" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) &&
    parsed.pathname === "/manticore_test",
    "Only loopback manticore_test is allowed",
  );

  const { connectToDatabase } = await import("../db");

  await connectToDatabase();

  await Promise.all([
    SellerApplication.init(),
    UserAccount.init(),
    AccessGrant.init(),
    AuditEvent.init(),
  ]);

  const admin = new Types.ObjectId();

  const owners = Array.from(
    { length: 4 },
    () => new Types.ObjectId(),
  );

  const draftId = new Types.ObjectId();
  const submittedId = new Types.ObjectId();
  const reviewId = new Types.ObjectId();
  const informationId = new Types.ObjectId();
  const upperBound = new Types.ObjectId();

  const ids = [
    draftId,
    submittedId,
    reviewId,
    informationId,
  ];

  const adminId = admin.toHexString();

  const deps = {
    resolveUserId: async () => adminId,
  };

  const now = new Date();

  try {
    await UserAccount.create(
      [admin, ...owners].map(userId => ({
        _id: userId,
        email: userId.toHexString() + "@example.test",
        status: "active",
      })),
    );

    await SellerApplication.create([
      {
        _id: draftId,
        userId: owners[0],
        businessName: "Private draft fixture",
        sellerType: "business",
      },
      {
        _id: submittedId,
        userId: owners[1],
        businessName: "Submitted fixture",
        sellerType: "business",
        status: "submitted",
        submittedAt: now,
      },
      {
        _id: reviewId,
        userId: owners[2],
        businessName: "Review fixture",
        sellerType: "individual",
        status: "underReview",
        submittedAt: now,
      },
      {
        _id: informationId,
        userId: owners[3],
        businessName: "Information fixture",
        sellerType: "business",
        status: "needsInformation",
        submittedAt: now,
        reviewedAt: now,
        reviewedBy: admin,
        decisionNote: "Restricted internal rationale",
      },
    ]);

    const queue = {
      before: upperBound.toHexString(),
      limit: 1,
    };

    const detail = {
      applicationId: informationId.toHexString(),
    };

    assert.deepEqual(
      await listSellerApplicationsForAdmin(queue, deps),
      { ok: false, code: "forbidden" },
    );

    await AccessGrant.create({
      userId: admin,
      role: "support",
      grantedBy: owners[0],
    });

    assert.deepEqual(
      await readSellerApplicationForAdmin(detail, deps),
      { ok: false, code: "forbidden" },
    );

    const adminGrant = await AccessGrant.create({
      userId: admin,
      role: "admin",
      grantedBy: owners[0],
    });

    await AccessGrant.collection.updateOne({ _id: adminGrant._id }, { $unset: { scopeId: "" } });
    assert.deepEqual(await readSellerApplicationForAdmin(detail, deps), { ok: false, code: "forbidden" });
    await AccessGrant.collection.updateOne({ _id: adminGrant._id }, { $set: { scopeId: null } });

    const first = await listSellerApplicationsForAdmin(
      queue,
      deps,
    );

    assert.ok(first.ok, JSON.stringify(first));

    assert.equal(first.applications.length, 1);

    assert.equal(
      first.applications[0].applicationId,
      reviewId.toHexString(),
    );

    assert.equal(
      first.nextCursor,
      reviewId.toHexString(),
    );

    assert.ok(first.nextCursor);

    const second = await listSellerApplicationsForAdmin(
      { before: first.nextCursor, limit: 1 },
      deps,
    );

    assert.ok(second.ok, JSON.stringify(second));

    assert.equal(
      second.applications[0].applicationId,
      submittedId.toHexString(),
    );

    const filtered = await listSellerApplicationsForAdmin(
      {
        status: "needsInformation",
        before: upperBound.toHexString(),
        limit: 1,
      },
      deps,
    );

    assert.ok(filtered.ok, JSON.stringify(filtered));

    assert.equal(
      filtered.applications[0].applicationId,
      informationId.toHexString(),
    );

    const found = await readSellerApplicationForAdmin(
      detail,
      deps,
    );

    assert.ok(found.ok, JSON.stringify(found));

    assert.equal(
      found.application.status,
      "needsInformation",
    );

    assert.deepEqual(
      Object.keys(found.application).sort(),
      [
        "applicationId",
        "applicationVersion",
        "businessName",
        "sellerType",
        "status",
        "updatedAt",
        "submittedAt",
      ].sort(),
    );

    assert.equal(
      JSON.stringify(found).includes(
        "Restricted internal rationale",
      ),
      false,
    );

    assert.deepEqual(
      await readSellerApplicationForAdmin(
        { applicationId: draftId.toHexString() },
        deps,
      ),
      { ok: false, code: "not_found" },
    );

    assert.deepEqual(
      await readSellerApplicationForAdmin(
        { applicationId: new Types.ObjectId().toHexString() },
        deps,
      ),
      { ok: false, code: "not_found" },
    );

    assert.deepEqual(
      await readSellerApplicationForAdmin(detail, {
        resolveUserId: async () => owners[3].toHexString(),
      }),
      { ok: false, code: "forbidden" },
    );

    await UserAccount.updateOne(
      { _id: admin },
      { $set: { status: "suspended" } },
    );

    assert.deepEqual(
      await listSellerApplicationsForAdmin(queue, deps),
      { ok: false, code: "forbidden" },
    );

    await UserAccount.updateOne(
      { _id: admin },
      { $set: { status: "active" } },
    );

    await AccessGrant.updateOne(
      { _id: adminGrant._id },
      {
        $set: {
          status: "revoked",
          revokedBy: owners[0],
          revokedAt: new Date(),
        },
      },
    );

    assert.deepEqual(
      await readSellerApplicationForAdmin(detail, deps),
      { ok: false, code: "forbidden" },
    );

    assert.equal(
      await SellerApplication.countDocuments({
        _id: { $in: ids },
      }),
      4,
    );

    const unchanged = await SellerApplication.findById(
      informationId,
    );

    assert.equal(
      unchanged?.decisionNote,
      "Restricted internal rationale",
    );

    assert.equal(
      unchanged?.status,
      "needsInformation",
    );

    assert.equal(
      await AuditEvent.countDocuments({
        targetType: "seller_application",
        targetId: {
          $in: ids.map(value => value.toHexString()),
        },
      }),
      0,
    );

  } finally {
    await SellerApplication.collection.deleteMany({
      _id: { $in: ids },
    });

    await AccessGrant.collection.deleteMany({
      userId: admin,
    });

    await UserAccount.collection.deleteMany({
      _id: { $in: [admin, ...owners] },
    });
  }
});


import {
  readSellerApplicationFeedback,
} from "./seller-application-service";
