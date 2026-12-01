import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import test, { after } from "node:test";
import mongoose, { Types } from "mongoose";
import { registerSessionAuthority, revokeSessionAuthority } from "../auth/session-authority";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";
import { SellerApplication } from "../models/seller-application";
import {
  SellerAgreementAcceptance, SellerAgreementVersion, SellerEvidence, SellerEvidenceEvent, SellerVerificationCase,
  SellerVerificationPolicy, SellerVerificationPolicyHead,
} from "../models/seller-verification";
import { SessionAuthority } from "../models/session-authority";
import { UserAccount } from "../models/user-account";
import { createSellerApplicationDraftRepository, createSellerApplicationServiceRepository } from "./seller-application-service";
import { assignSellerVerificationMarket, publishSellerVerificationPolicy } from "./seller-verification-configuration";
import { readActiveSession } from "../auth/session-authority";
import { acceptSellerAgreement, evaluateSellerEligibility, readSellerOnboardingOverview, readSellerVerificationProgress, reviewSellerEvidence, submitSellerEvidence } from "./seller-verification-service";

after(async () => { if (mongoose.connection.readyState !== 0) await mongoose.disconnect(); });

test("configured seller verification orders evidence, exact-version agreements and audit with authority", async t => {
  const uri = new URL(process.env.MONGODB_URI ?? "");
  assert.ok(uri.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(uri.hostname) && uri.pathname === "/manticore_test");
  const repo = createSellerApplicationServiceRepository();
  await repo.connect();
  const models = [SellerAgreementAcceptance, SellerAgreementVersion, SellerEvidence, SellerEvidenceEvent, SellerVerificationCase,
    SellerVerificationPolicy, SellerVerificationPolicyHead, SellerApplication, SessionAuthority, UserAccount, AccessGrant, AuditEvent];
  await Promise.all(models.map(model => model.init()));
  const [owner, foreign, reviewer, app, v1, v2, corrupt] = Array.from({ length: 7 }, () => new Types.ObjectId());
  const users = [owner, foreign, reviewer];
  const applicationId = app.toHexString();
  const policyId = v1.toHexString();
  const market = "T" + app.toHexString().slice(-10).toUpperCase();
  const key = "terms-" + app.toHexString();
  const requirementKey = "synthetic-evidence";
  const documentDigest = randomBytes(32).toString("hex");
  const digest1 = randomBytes(32).toString("hex");
  const digest2 = randomBytes(32).toString("hex");
  const required = [{ key: requirementKey, label: "Synthetic requirement", required: true }];
  const evidenceInput = { applicationId, policyId, requirementKey, contentDigest: documentDigest, expectedRevision: null };
  const agreementInput = { applicationId, policyId, key, version: 1, contentDigest: digest1 };
  const audit = { targetType: "seller_verification", scopeId: applicationId };
  const system = { kind: "system", purpose: "account_lifecycle" } as const;
  try {
    await UserAccount.create(users.map(id => ({ _id: id, email: id + "@example.test" })));
    const [applicant, outsider, admin] = await Promise.all(users.map(async id => {
      const identity = { userId: id.toHexString(), sessionId: randomBytes(32).toString("hex") };
      assert.equal(await repo.runTransaction(session => registerSessionAuthority(
        identity.userId, identity.sessionId, new Date(Date.now() + 120000), session,
      )), true);
      return { ...identity, resolveSession: async () => identity };
    }));
    await AccessGrant.create({ userId: reviewer, role: "admin", grantedBy: owner });
    await SellerApplication.create({ _id: app, userId: owner, businessName: "Synthetic applicant", sellerType: "business" });
    assert.deepEqual(await readSellerVerificationProgress(applicationId, applicant), { ok: false, code: "configuration" });
    const unconfigured = await readSellerOnboardingOverview(applicant);
    assert.ok(unconfigured.ok);
    assert.equal(unconfigured.application?.applicationId, applicationId);
    assert.deepEqual(unconfigured.extension, { ok: false, code: "configuration" });
    const foreignOverview = await readSellerOnboardingOverview(outsider);
    assert.ok(foreignOverview.ok);
    assert.equal(foreignOverview.application, null);
    assert.equal(foreignOverview.extension, undefined);
    assert.deepEqual(await readSellerVerificationProgress(applicationId, outsider), { ok: false, code: "not_found" });
    assert.deepEqual(await submitSellerEvidence(evidenceInput, outsider), { ok: false, code: "not_found" });
    await SellerVerificationCase.create({ applicationId, market });
    const effectiveAt = new Date(Date.now() - 60000);
    await SellerAgreementVersion.create([
      { key, version: 1, reacceptFrom: 1, contentDigest: digest1, effectiveAt },
      { key, version: 2, reacceptFrom: 2, contentDigest: digest2, effectiveAt },
    ]);
    await SellerVerificationPolicy.create([
      { _id: v1, market, sellerType: "business", version: 1, effectiveAt, requirements: required,
        agreements: [{ key, version: 1, required: true }] },
      { _id: v2, market, sellerType: "business", version: 2, effectiveAt, requirements: required,
        agreements: [{ key, version: 2, required: true }] },
      { _id: corrupt, market, sellerType: "business", version: 3, effectiveAt, requirements: [...required, ...required],
        agreements: [] },
    ]);
    const head = await SellerVerificationPolicyHead.create({ market, sellerType: "business", policyId });
    assert.deepEqual(await evaluateSellerEligibility(applicationId, admin), { ok: false, code: "not_found" });
    const overview = await readSellerVerificationProgress(applicationId, applicant);
    assert.ok(overview.ok);
    assert.equal(overview.eligible, false);
    assert.equal(overview.requirements[0].state, "missing");
    assert.equal(overview.agreements[0].accepted, false);

    const auditFailure = t.mock.method(AuditEvent, "create", async () => { throw new Error("Synthetic audit failure"); });
    try {
      assert.deepEqual(await submitSellerEvidence(evidenceInput, applicant), { ok: false, code: "unavailable" });
      assert.equal(await SellerEvidence.countDocuments({ applicationId }), 0);
      assert.equal(await AuditEvent.countDocuments(audit), 0);
    } finally {
      auditFailure.mock.restore();
    }
    assert.deepEqual(await submitSellerEvidence(evidenceInput, applicant), { ok: true, revision: 1 });
    assert.deepEqual(await submitSellerEvidence(evidenceInput, applicant), { ok: false, code: "conflict" });
    assert.deepEqual(await submitSellerEvidence({ ...evidenceInput, expectedRevision: 1 }, applicant), { ok: false, code: "conflict" });
    const secondDigest = randomBytes(32).toString("hex");
    assert.deepEqual(await submitSellerEvidence({ ...evidenceInput, contentDigest: secondDigest, expectedRevision: 1 }, applicant), { ok: true, revision: 2 });
    assert.deepEqual(await submitSellerEvidence({ ...evidenceInput, contentDigest: documentDigest, expectedRevision: 2 }, applicant), { ok: false, code: "conflict" });
    assert.deepEqual(await acceptSellerAgreement({ ...agreementInput, contentDigest: digest2 }, applicant), { ok: false, code: "conflict" });
    const acceptance = await acceptSellerAgreement(agreementInput, applicant);
    assert.ok(acceptance.ok);
    assert.deepEqual(await acceptSellerAgreement(agreementInput, applicant), { ok: false, code: "conflict" });
    assert.deepEqual(await acceptSellerAgreement(agreementInput, outsider), { ok: false, code: "not_found" });
    // Even valid historical consent cannot silently cross an entity-type boundary.
    const individualPolicy = await SellerVerificationPolicy.create({
      market, sellerType: "individual", version: 1, effectiveAt, requirements: required,
      agreements: [{ key, version: 1, required: true }],
    });
    await SellerVerificationPolicyHead.create({ market, sellerType: "individual", policyId: individualPolicy._id });
    await SellerApplication.updateOne({ _id: app }, { $set: { sellerType: "individual" } });
    const differentScope = await readSellerVerificationProgress(applicationId, applicant);
    assert.ok(differentScope.ok);
    assert.equal(differentScope.agreements[0].accepted, false);
    // A concurrent entity-type edit after the owner projection must not mix
    // the old application with the new policy. Both reads share one snapshot.
    const draftRepo = createSellerApplicationDraftRepository();
    let reads = 0;
    const coherent = await readSellerOnboardingOverview({
      ...applicant,
      repository: {
        ...draftRepo,
        findAccountStatus: readActiveSession,
        async findLatestOwned(userId, session) {
          const owned = await draftRepo.findLatestOwned(userId, session);
          if (++reads === 1) {
            await SellerApplication.updateOne({ _id: app }, { $set: { sellerType: "business" } });
          }
          return owned;
        },
      },
    });
    assert.ok(coherent.ok && coherent.extension?.ok);
    assert.equal(reads, 1);
    assert.equal(coherent.application?.sellerType, "individual");
    assert.equal(coherent.extension.policyId, individualPolicy._id.toString());
    assert.equal(coherent.extension.agreements[0].accepted, false);
    assert.equal((await SellerApplication.findById(app))?.sellerType, "business");
    const historical = await readSellerVerificationProgress(applicationId, applicant);
    assert.ok(historical.ok);
    assert.equal(historical.agreements[0].accepted, true);

    // Simulate corruption bypassing model protections in the isolated fixture.
    const acceptanceRecord = await SellerAgreementAcceptance.findOne({ applicationId, key, version: 1 }).orFail();
    await SellerAgreementAcceptance.collection.updateOne({ _id: acceptanceRecord._id }, {
      $set: { policyId: new Types.ObjectId() },
    });
    assert.deepEqual(await readSellerVerificationProgress(applicationId, applicant), { ok: false, code: "configuration" });
    await SellerAgreementAcceptance.collection.updateOne({ _id: acceptanceRecord._id }, { $set: { policyId: v1 } });

    await SellerApplication.updateOne({ _id: app }, { $set: { status: "underReview", submittedAt: effectiveAt } });
    const review = {
      applicationId, policyId, requirementKey, expectedRevision: 2, status: "verified",
      validUntil: new Date(Date.now() + 60000).toISOString(),
    };
    assert.deepEqual(await reviewSellerEvidence(review, outsider), { ok: false, code: "forbidden" });
    assert.deepEqual(await reviewSellerEvidence({ ...review, expectedRevision: 1 }, admin), { ok: false, code: "conflict" });
    assert.deepEqual(await reviewSellerEvidence(review, admin), { ok: true, status: "verified" });
    const progress = await readSellerVerificationProgress(applicationId, applicant);
    assert.ok(progress.ok);
    assert.equal(progress.requirementsMet, true);
    assert.deepEqual(await evaluateSellerEligibility(applicationId, admin), progress);
    assert.deepEqual(await evaluateSellerEligibility(applicationId, outsider), { ok: false, code: "forbidden" });
    assert.deepEqual(progress.blockers, ["operational_prerequisites"]);
    const output = JSON.stringify(progress);
    for (const secret of [owner.toHexString(), reviewer.toHexString(), digest1, documentDigest, secondDigest]) {
      assert.ok(!output.includes(secret));
    }
    const evidence = await SellerEvidence.findOne({ applicationId }).orFail();
    assert.equal(evidence.revision, 2);
    assert.equal(await SellerEvidenceEvent.countDocuments({ evidenceId: evidence._id }), 3);
    await SellerEvidence.collection.updateOne({ _id: evidence._id }, {
      $set: { submittedAt: new Date(Date.now() - 120000), validUntil: new Date(Date.now() - 60000) },
    });
    const expired = await readSellerVerificationProgress(applicationId, applicant);
    assert.ok(expired.ok);
    assert.equal(expired.requirements[0].state, "expired");
    assert.equal(expired.requirementsMet, false);

    await SellerApplication.updateOne({ _id: app }, { $set: { status: "submitted" } });
    let attempts = 0;
    const stale = await acceptSellerAgreement(agreementInput, {
      ...applicant,
      repository: {
        ...repo,
        async runTransaction(work) {
          return repo.runTransaction(async session => {
            if (++attempts === 1) {
              await SellerVerificationPolicyHead.findById(head._id).session(session).orFail();
              await SellerVerificationPolicyHead.updateOne({ _id: head._id, policyId }, { $set: { policyId: v2 } });
            }
            return work(session);
          });
        },
      },
    });
    assert.deepEqual(stale, { ok: false, code: "conflict" });
    assert.ok(attempts >= 2);
    const changed = await readSellerVerificationProgress(applicationId, applicant);
    assert.ok(changed.ok);
    assert.equal(changed.agreements[0].accepted, false);
    assert.equal(changed.requirements[0].state, "missing");
    assert.ok((await acceptSellerAgreement({ applicationId, policyId: v2.toHexString(), key, version: 2, contentDigest: digest2 }, applicant)).ok);
    const history = await SellerAgreementAcceptance.find({ applicationId }).select("+contentDigest").sort({ version: 1 }).lean();
    assert.deepEqual(history.map(row => [row.version, row.contentDigest]), [[1, digest1], [2, digest2]]);
    await assert.rejects(SellerAgreementAcceptance.deleteOne({ _id: history[0]._id }), /cannot be changed/);
    await SellerVerificationPolicyHead.updateOne({ _id: head._id }, { $set: { policyId: corrupt } });
    assert.deepEqual(await readSellerVerificationProgress(applicationId, applicant), { ok: false, code: "configuration" });
    assert.equal(await repo.runTransaction(session => revokeSessionAuthority(
      applicant.userId, applicant.sessionId, system, session,
    )), true);
    assert.deepEqual(await readSellerVerificationProgress(applicationId, applicant), { ok: false, code: "forbidden" });
    assert.deepEqual(await readSellerOnboardingOverview(applicant), { ok: false, code: "forbidden" });
    assert.equal(await AuditEvent.countDocuments(audit), 5);
  } finally {
    const rows = await SellerEvidence.find({ applicationId }).select("_id").lean();
    await SellerEvidenceEvent.collection.deleteMany({ evidenceId: { $in: rows.map(row => row._id) } });
    await SellerEvidence.collection.deleteMany({ applicationId: app });
    await SellerAgreementAcceptance.collection.deleteMany({ applicationId: app });
    await SellerAgreementVersion.collection.deleteMany({ key });
    await SellerVerificationPolicyHead.collection.deleteMany({ market });
    await SellerVerificationPolicy.collection.deleteMany({ market });
    await SellerVerificationCase.collection.deleteMany({ applicationId: app });
    await SellerApplication.collection.deleteOne({ _id: app });
    await AuditEvent.collection.deleteMany({ $or: [audit, { targetType: "session_authority", scopeId: { $in: users.map(id => id.toHexString()) } }] });
    await AccessGrant.collection.deleteMany({ userId: { $in: users } });
    await SessionAuthority.collection.deleteMany({ userId: { $in: users } });
    await UserAccount.collection.deleteMany({ _id: { $in: users } });
  }
});


test("trusted verification configuration is gated, versioned, atomic and owner scoped", async t => {
  const uri = new URL(process.env.MONGODB_URI ?? "");
  assert.ok(uri.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(uri.hostname) && uri.pathname === "/manticore_test");
  const repo = createSellerApplicationServiceRepository();
  await repo.connect();
  await Promise.all([SellerVerificationPolicy, SellerVerificationPolicyHead, SellerVerificationCase,
    SellerAgreementVersion, SellerApplication, SessionAuthority, UserAccount, AccessGrant, AuditEvent].map(model => model.init()));
  const [owner, reviewer, foreign, app] = Array.from({ length: 4 }, () => new Types.ObjectId());
  const users = [owner, reviewer, foreign];
  const applicationId = app.toHexString();
  const market = "T" + applicationId.slice(-10).toUpperCase();
  const key = "synthetic-" + applicationId;
  const digest = randomBytes(32).toString("hex");
  const contents = {
    requirements: [{ key: "synthetic-document", label: "Synthetic document", required: true }],
    agreements: [{ key, version: 1, required: true }],
  };
  const initial = { market, sellerType: "business", expectedPolicyId: null, contents };
  const audit = { targetType: "seller_verification", $or: [{ scopeId: market }, { scopeId: applicationId }] };
  try {
    await UserAccount.create(users.map(id => ({ _id: id, email: id + "@example.test" })));
    const [applicant, admin, outsider] = await Promise.all(users.map(async id => {
      const identity = { userId: id.toHexString(), sessionId: randomBytes(32).toString("hex") };
      assert.equal(await repo.runTransaction(session => registerSessionAuthority(
        identity.userId, identity.sessionId, new Date(Date.now() + 120000), session,
      )), true);
      return { ...identity, resolveSession: async () => identity };
    }));
    await AccessGrant.create({ userId: reviewer, role: "admin", grantedBy: owner });
    const draft = await SellerApplication.create({ _id: app, userId: owner, businessName: "Configuration fixture", sellerType: "business" });
    const assignment = { applicationId, market, expectedUpdatedAt: draft.updatedAt.toISOString() };
    const approvedAdmin = { ...admin, authorizeConfiguration: async () => true };
    const approvedOwner = { ...applicant, authorizeConfiguration: async () => true };
    assert.deepEqual(await publishSellerVerificationPolicy(initial, admin), { ok: false, code: "forbidden" });
    assert.deepEqual(await publishSellerVerificationPolicy(initial, approvedOwner), { ok: false, code: "forbidden" });
    assert.deepEqual(await publishSellerVerificationPolicy({ ...initial, contents: { ...contents, requirements: [...contents.requirements, ...contents.requirements] } }, approvedAdmin), { ok: false, code: "invalid" });
    assert.deepEqual(await publishSellerVerificationPolicy(initial, approvedAdmin), { ok: false, code: "configuration" });
    assert.deepEqual(await assignSellerVerificationMarket(assignment, approvedOwner), { ok: false, code: "configuration" });
    await SellerAgreementVersion.create({ key, version: 1, reacceptFrom: 1, contentDigest: digest,
      effectiveAt: new Date(Date.now() - 60000) });
    const failure = t.mock.method(AuditEvent, "create", async () => { throw new Error("Synthetic publication audit failure"); });
    try {
      assert.deepEqual(await publishSellerVerificationPolicy(initial, approvedAdmin), { ok: false, code: "unavailable" });
      assert.equal(await SellerVerificationPolicy.countDocuments({ market }), 0);
      assert.equal(await SellerVerificationPolicyHead.countDocuments({ market }), 0);
    } finally { failure.mock.restore(); }
    const first = await publishSellerVerificationPolicy(initial, approvedAdmin);
    assert.ok(first.ok);
    assert.equal(first.version, 1);
    assert.deepEqual(await publishSellerVerificationPolicy(initial, approvedAdmin), { ok: false, code: "conflict" });
    assert.deepEqual(await assignSellerVerificationMarket(assignment, applicant), { ok: false, code: "forbidden" });
    assert.deepEqual(await assignSellerVerificationMarket(assignment, { ...outsider, authorizeConfiguration: async () => true }), { ok: false, code: "not_found" });
    assert.deepEqual(await assignSellerVerificationMarket({ ...assignment, expectedUpdatedAt: new Date(0).toISOString() }, approvedOwner), { ok: false, code: "conflict" });
    assert.deepEqual(await assignSellerVerificationMarket(assignment, approvedOwner), { ok: true, market, policyId: first.policyId });
    assert.deepEqual(await assignSellerVerificationMarket(assignment, approvedOwner), { ok: false, code: "conflict" });
    const progress = await readSellerVerificationProgress(applicationId, applicant);
    assert.ok(progress.ok);
    assert.equal(progress.policyId, first.policyId);
    assert.equal(progress.eligible, false);
    const next = { ...initial, expectedPolicyId: first.policyId };
    const competing = await Promise.all([
      publishSellerVerificationPolicy(next, approvedAdmin),
      publishSellerVerificationPolicy(next, approvedAdmin),
    ]);
    assert.equal(competing.filter(result => result.ok).length, 1);
    assert.equal(competing.filter(result => !result.ok && result.code === "conflict").length, 1);
    assert.deepEqual((await SellerVerificationPolicy.find({ market }).sort({ version: 1 }).lean()).map(row => row.version), [1, 2]);
    assert.equal(await AuditEvent.countDocuments(audit), 3);
    assert.equal(await repo.runTransaction(session => revokeSessionAuthority(
      admin.userId, admin.sessionId, { kind: "system", purpose: "account_lifecycle" }, session,
    )), true);
    assert.deepEqual(await publishSellerVerificationPolicy(next, approvedAdmin), { ok: false, code: "forbidden" });
  } finally {
    await SellerVerificationPolicyHead.collection.deleteMany({ market });
    await SellerVerificationPolicy.collection.deleteMany({ market });
    await SellerAgreementVersion.collection.deleteMany({ key });
    await SellerVerificationCase.collection.deleteMany({ applicationId: app });
    await SellerApplication.collection.deleteOne({ _id: app });
    await AuditEvent.collection.deleteMany({ $or: [audit, { targetType: "session_authority", scopeId: { $in: users.map(id => id.toHexString()) } }] });
    await AccessGrant.collection.deleteMany({ userId: { $in: users } });
    await SessionAuthority.collection.deleteMany({ userId: { $in: users } });
    await UserAccount.collection.deleteMany({ _id: { $in: users } });
  }
});
