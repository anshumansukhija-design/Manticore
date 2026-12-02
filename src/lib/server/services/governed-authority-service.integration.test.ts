import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { after, test } from "node:test";
import mongoose, { Types } from "mongoose";
import { buildAuthConfig } from "../auth/auth-config";
import { isBoundAccountSessionActive, registerBoundAccountSession } from "../auth/account-session-authority";
import { hashStepUpProof, hashStepUpSession } from "../auth/admin-step-up-proof";
import type { AdminStepUpAction } from "../auth/admin-step-up-actions";
import { AccountSession } from "../models/account-session";
import { AccessGrant } from "../models/access-grant";
import { AdminStepUpProof } from "../models/admin-step-up-proof";
import { AuditEvent } from "../models/audit-event";
import { UserAccount } from "../models/user-account";
import { SellerProfile, Shop } from "../models/seller-shop";
import {
  provisionSellerDraftFixture,
  readSellerDraftWorkspace,
  changeSellerDraftWorkspace,
} from "./seller-draft-workspace";
import { SellerApplication } from "../models/seller-application";
import { SellerVerificationSubjectRevision } from "../models/seller-verification-subject";
import { SellerVerificationEvidenceSubmission } from "../models/seller-verification-evidence";
import {
  SellerVerificationPolicyApproval, SellerVerificationPolicyApprovalRevocation,
  SellerVerificationPolicyIdentity, SellerVerificationPolicyPublication, SellerVerificationPolicyRevision,
} from "../models/seller-verification-policy";
import { seedSellerTestVerification } from "../scripts/seed-seller-test-verification";
import { digestGovernedAuthorityCommand, executeGovernedAuthorityCommand } from "./governed-authority-service";
import { advancePlatformAuthorityFence, readSellerApprovalFence } from "./seller-approval-fence";
import { resolveEffectiveSellerVerificationPolicy } from "./seller-verification-effective-policy";
import { createPublicationRepository } from "./seller-verification-publication-service";
import { createEvidenceSubmissionRepository, submitSellerVerificationEvidence } from "./seller-verification-evidence-submission-service";
import { changeTestVerification, verificationWorkspaceEnabled } from "./seller-test-verification-workspace";
import { fixtureAsset, fixtureGovernance, syntheticMarket, verificationFixture } from "./seller-test-verification-fixture";

const objectId = () => new Types.ObjectId();
const opaque = () => randomBytes(32).toString("hex");

test("governed authority orders persisted session, grant and policy invalidation", async t => {
  const uri = new URL(process.env.MONGODB_URI ?? "");
  assert.equal(uri.protocol, "mongodb:");
  assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(uri.hostname));
  assert.equal(uri.pathname, "/manticore_test");

  const [admin, independent, policyAuthor, publisher, owner, malformed] = Array.from({ length: 6 }, objectId);
  const users = [admin, independent, policyAuthor, publisher, owner, malformed];
  const applicationId = objectId();
  const scope = { marketId: syntheticMarket, sellerType: "business" as const };
  const fixture = verificationFixture("business");
  const accountCommand = { action: "account.suspend" as const, userId: owner.toHexString(),
    expectedRevision: 0, evidenceId: objectId().toHexString(), reasonCode: "securityIncident" };
  if (!await verificationWorkspaceEnabled()) {
    assert.notEqual(process.env.MANTICORE_REQUIRE_POSITIVE_SELLER_WORKSPACE, "1");
    assert.deepEqual(await executeGovernedAuthorityCommand(accountCommand, opaque()), { ok: false, code: "unavailable" });
    return;
  }

  const { connectToDatabase } = await import("../db");
  const database = await connectToDatabase();
  await Promise.all([UserAccount.init(), AccessGrant.init(), AccountSession.init(), AdminStepUpProof.init()]);
  const policyIds = (["business", "individual"] as const).map(type => objectIdFrom(verificationFixture(type).policy.policyId));
  function objectIdFrom(value: string) { return new Types.ObjectId(value); }
  const bindings = new Map<string, { userId: string; sessionId: string; epoch: number }>();
  const proofRecordIds: string[] = [];
  let draftProfileId: Types.ObjectId | undefined;

  async function bind(user: Types.ObjectId) {
    const userId = user.toHexString();
    const sessionId = opaque();
    const epoch = await registerBoundAccountSession(userId, sessionId);
    assert.notEqual(epoch, null);
    const result = { userId, sessionId, epoch: epoch as number };
    bindings.set(userId, result);
    return result;
  }

  const jwt = buildAuthConfig({}).callbacks?.jwt;
  assert.ok(jwt);
  const validToken = async ({ userId, sessionId, epoch }: Awaited<ReturnType<typeof bind>>) =>
    jwt({ token: { sub: userId, manticoreSessionId: sessionId, manticoreSessionEpoch: epoch } } as unknown as Parameters<typeof jwt>[0]);

  async function authorize<T extends { action: AdminStepUpAction; evidenceId: string; userId?: string; policyId?: string }>(
    command: T, options: {
    actor?: Types.ObjectId; action?: AdminStepUpAction; alteredSession?: string; expires?: boolean; decisionActor?: Types.ObjectId;
    existingDecision?: boolean;
  } = {}) {
    const commandDigest = digestGovernedAuthorityCommand(command);
    assert.ok(commandDigest);
    if (!options.existingDecision) await AuditEvent.create({
      _id: command.evidenceId, actorType: "user", actorUserId: options.decisionActor ?? independent,
      action: "authority.decision.recorded", targetType: "authority_command", targetId: commandDigest,
      scopeType: "authority_target", scopeId: command.policyId ?? command.userId,
      outcome: "success", reason: "Independent isolated authority fixture",
    });
    const actor = options.actor ?? admin;
    const bound = bindings.get(actor.toHexString());
    assert.ok(bound);
    const cleartext = opaque();
    const proofHash = hashStepUpProof(cleartext);
    proofRecordIds.push(proofHash);
    const now = Date.now();
    await AdminStepUpProof.create({
      actorId: actor, sessionHash: hashStepUpSession(options.alteredSession ?? bound.sessionId),
      proofHash, action: options.action ?? command.action, commandDigest,
      verifiedAt: new Date(now - 2_000), expiresAt: new Date(options.expires ? now - 1_000 : now + 60_000),
    });
    return { cleartext, proofHash, execute: (input = command) =>
      executeGovernedAuthorityCommand(input, cleartext, { resolveSession: async () => bound }) };
  }

  try {
    await UserAccount.create(users.map(_id => ({ _id, email: _id.toHexString() + "@example.test", status: "active" })));
    await AccessGrant.create([admin, independent, policyAuthor, publisher].map(userId => ({
      userId, role: "admin", scopeId: null, grantedBy: independent,
    })));
    await AccessGrant.collection.insertOne({
      userId: malformed, role: "admin", status: "active", scopeId: [null], grantedBy: independent,
    });
    for (const user of [admin, independent, owner, malformed]) await bind(user);
    const first = bindings.get(owner.toHexString());
    assert.ok(first && await validToken(first));

    const targetSession = {
      ...accountCommand, action: "account.session.revoke" as const,
      sessionHash: hashStepUpSession(first.sessionId), evidenceId: objectId().toHexString(),
    };
    const crossAction = await authorize(targetSession, { action: "auth.methods.update" });
    assert.deepEqual(await crossAction.execute(), { ok: false, code: "forbidden" });
    const wrongSession = await authorize(targetSession, { alteredSession: opaque(), existingDecision: true });
    assert.deepEqual(await wrongSession.execute(), { ok: false, code: "forbidden" });
    const expired = await authorize(targetSession, { expires: true, existingDecision: true });
    assert.deepEqual(await expired.execute(), { ok: false, code: "forbidden" });
    const wrongActor = await authorize(targetSession, { actor: malformed, existingDecision: true });
    assert.deepEqual(await wrongActor.execute(), { ok: false, code: "forbidden" });
    await AccessGrant.collection.updateOne({ userId: malformed }, { $set: { role: ["admin"], scopeId: null } });
    assert.deepEqual(await wrongActor.execute(), { ok: false, code: "forbidden" });
    const targeted = await authorize(targetSession, { existingDecision: true });
    assert.deepEqual(await targeted.execute({ ...targetSession, reasonCode: "accountPolicyViolation" } as typeof targetSession),
      { ok: false, code: "forbidden" });
    draftProfileId = new Types.ObjectId(
      await provisionSellerDraftFixture(owner.toHexString()),
    );

    const draftOwner = { resolveSession: async () => first };
    const workspace = await readSellerDraftWorkspace({}, draftOwner);
    assert.ok(workspace.ok);

    const draftCommand = {
      action: "create",
      expectedUpdatedAt: workspace.profile.updatedAt,
      name: "Concurrent fictional shop",
      description: "Governed session revocation race",
    };

    // Both actual writers contend on the platform authority
    // fence. Either serial ordering is valid.
    const [revocation, draftMutation] = await Promise.all([
      targeted.execute(),
      changeSellerDraftWorkspace(draftCommand, draftOwner),
    ]);

    assert.deepEqual(revocation, { ok: true });

    if (!draftMutation.ok) {
      assert.equal(draftMutation.code, "forbidden");
    }

    assert.equal(
      await Shop.countDocuments({ sellerId: draftProfileId }),
      draftMutation.ok ? 1 : 0,
    );

    assert.equal(await AuditEvent.countDocuments({
      actorUserId: owner,
      action: "seller.workspace.create",
    }), draftMutation.ok ? 1 : 0);

    // Once revoked, no replay may create another draft.
    assert.deepEqual(
      await changeSellerDraftWorkspace(draftCommand, draftOwner),
      { ok: false, code: "forbidden" },
    );

    assert.equal(await validToken(first), null);
    assert.deepEqual(await targeted.execute(), { ok: false, code: "forbidden" });

    const replacement = await bind(owner);
    assert.ok(await validToken(replacement));
    assert.equal(await validToken(first), null);

    const revokeAll = await authorize({
      ...accountCommand, action: "account.sessions.revoke", expectedRevision: 1, evidenceId: objectId().toHexString(),
    });
    const failAudit = t.mock.method(AuditEvent, "create", async () => { throw new Error("Isolated audit failure"); });
    try {
      assert.deepEqual(await revokeAll.execute(), { ok: false, code: "unavailable" });
    } finally { failAudit.mock.restore(); }
    assert.ok(await validToken(replacement));
    assert.equal((await AdminStepUpProof.findOne({ proofHash: revokeAll.proofHash }).lean())?.consumedAt, null);
    const repeated = await Promise.all([revokeAll.execute(), revokeAll.execute()]);
    assert.equal(repeated.filter(result => result.ok).length, 1);
    assert.equal(await validToken(replacement), null);

    const beforeSuspend = await bind(owner);
    const suspend = await authorize({ ...accountCommand, expectedRevision: 2 });
    const read = Promise.withResolvers<void>();
    const resume = Promise.withResolvers<void>();
    const dependent = database.connection.transaction(async session => {
      if (!await isBoundAccountSessionActive(beforeSuspend.userId, beforeSuspend.sessionId, beforeSuspend.epoch, session)) return false;
      read.resolve();
      await resume.promise;
      await advancePlatformAuthorityFence(session);
      return isBoundAccountSessionActive(beforeSuspend.userId, beforeSuspend.sessionId, beforeSuspend.epoch, session);
    });
    try {
      await Promise.race([read.promise, dependent.then(() => { throw new Error("No active snapshot"); })]);
      assert.deepEqual(await suspend.execute(), { ok: true });
    } finally { resume.resolve(); }
    assert.equal(await dependent, false);
    assert.equal(await validToken(beforeSuspend), null);
    assert.equal(await registerBoundAccountSession(owner.toHexString(), opaque()), null);
    await UserAccount.updateOne({ _id: owner }, { $set: { status: "active" } });
    assert.equal(await validToken(beforeSuspend), null);
    const restored = await bind(owner);
    await UserAccount.updateOne({ _id: owner }, { $set: { status: "closed" }, $inc: { sessionEpoch: 1 } });
    assert.equal(await validToken(restored), null);
    await UserAccount.updateOne({ _id: owner }, { $set: { status: "active" } });

    const support = await AccessGrant.create({ userId: owner, role: "support", scopeId: null, grantedBy: admin });
    const revokeSupport = await authorize({
      action: "platform.grant.revoke", grantId: support._id.toString(), userId: owner.toHexString(),
      role: "support", scopeId: null, expectedGrantedAt: support.grantedAt.toISOString(),
      reasonCode: "accessNoLongerRequired", evidenceId: objectId().toHexString(),
    });
    assert.deepEqual(await revokeSupport.execute(), { ok: true });
    assert.equal((await AccessGrant.findById(support._id).lean())?.status, "revoked");
    assert.equal(await AuditEvent.countDocuments({ action: "platform.grant.revoke", targetId: support._id.toString() }), 1);

    const targetAdmin = await AccessGrant.findOne({ userId: publisher, role: "admin" }).lean();
    assert.ok(targetAdmin);
    const revokeAdmin = await authorize({
      action: "platform.grant.revoke", grantId: targetAdmin._id.toString(), userId: publisher.toHexString(),
      role: "admin", scopeId: null, expectedGrantedAt: targetAdmin.grantedAt.toISOString(),
      reasonCode: "accessNoLongerRequired", evidenceId: objectId().toHexString(),
    });
    assert.deepEqual(await revokeAdmin.execute(), { ok: false, code: "recovery_required" });
    assert.equal((await AccessGrant.findById(targetAdmin._id).lean())?.status, "active");
    assert.equal((await AdminStepUpProof.findOne({ proofHash: revokeAdmin.proofHash }).lean())?.consumedAt, null);

    await seedSellerTestVerification([policyAuthor.toHexString(), publisher.toHexString()]);
    const publication = createPublicationRepository();
    const validateGovernance = fixtureGovernance(publication);
    assert.equal((await resolveEffectiveSellerVerificationPolicy(scope, { validateGovernance })).ok, true);
    const revokePolicy = await authorize({
      action: "seller.verification.approval.revoke", approvalRecordId: fixture.approvalId,
      policyId: fixture.policy.policyId, policyRevision: 1, revisionId: fixture.revisionId,
      reasonCode: "governanceDecisionInvalidated", evidenceId: objectId().toHexString(),
    });

    await SellerApplication.create({ _id: applicationId, userId: owner, businessName: "Synthetic authority boundary", sellerType: "business" });
    const draft = await SellerApplication.findById(applicationId).lean();
    assert.ok(draft);
    const application = applicationId.toHexString();
    assert.ok((await changeTestVerification({
      action: "subject", applicationId: application, marketId: syntheticMarket, expectedUpdatedAt: draft.updatedAt.toISOString(),
    }, { resolveUserId: async () => owner.toHexString() })).ok);
    const current = await SellerApplication.findById(applicationId).lean();
    assert.ok(current);
    const assetRecordId = fixtureAsset({
      applicationId: application, userId: owner.toHexString(), applicationVersion: current.applicationVersion,
      subjectRevision: 1, policyId: fixture.policy.policyId, policyRevision: 1, requirementId: "synthetic-identity",
    }, "sample-a");

    const before = await publication.runTransaction(session => readSellerApprovalFence(scope, session));
    assert.ok(before);
    const pending = Promise.withResolvers<void>();
    const proceed = Promise.withResolvers<void>();
    const evidenceRepo = createEvidenceSubmissionRepository();
    const submission = submitSellerVerificationEvidence({
      applicationId: application, expectedUpdatedAt: current.updatedAt.toISOString(), expectedSubjectRevision: 1,
      expectedPolicyId: fixture.policy.policyId, expectedPolicyRevision: 1, expectedPublicationSequence: 1,
      expectedEvidenceRevision: 0, requirementId: "synthetic-identity", assetRecordId,
    }, {
      resolveUserId: async () => owner.toHexString(),
      validateGovernance,
      authorizeSubmission: async context => context.assetRecordId === assetRecordId && context.marketId === syntheticMarket,
      repository: { ...evidenceRepo, contendMarket: async (market, session) => {
        pending.resolve();
        await proceed.promise;
        assert.ok(evidenceRepo.contendMarket);
        return evidenceRepo.contendMarket(market, session);
      } },
    });
    try {
      await Promise.race([pending.promise, submission.then(result => { throw new Error(JSON.stringify(result)); })]);
      assert.deepEqual(await revokePolicy.execute(), { ok: true });
    } finally { proceed.resolve(); }
    assert.deepEqual(await submission, { ok: false, code: "policy_unavailable" });
    assert.equal(await SellerVerificationEvidenceSubmission.countDocuments({ applicationId }), 0);
    assert.equal(await publication.runTransaction(session => readSellerApprovalFence(scope, session)), before + 1);
    assert.equal((await resolveEffectiveSellerVerificationPolicy(scope, { validateGovernance })).ok, false);
    assert.equal(await SellerVerificationPolicyApprovalRevocation.countDocuments({ approvalRecordId: fixture.approvalId }), 1);
  } finally {
    if (draftProfileId) {
      await Shop.collection.deleteMany({
        sellerId: draftProfileId,
        syntheticWorkspace: true,
      });

      await SellerProfile.collection.deleteOne({
        _id: draftProfileId,
        ownerUserId: owner,
        syntheticWorkspace: true,
      });

      await AuditEvent.collection.deleteMany({
        action: "seller.workspace.provisioned",
        targetId: draftProfileId.toHexString(),
        scopeId: owner.toHexString(),
      });
    }

    await SellerVerificationEvidenceSubmission.collection.deleteMany({ applicationId });
    await SellerVerificationSubjectRevision.collection.deleteMany({ applicationId });
    await SellerApplication.collection.deleteMany({ _id: applicationId });
    await SellerVerificationPolicyApprovalRevocation.collection.deleteMany({ revokedBy: { $in: users } });
    await SellerVerificationPolicyPublication.collection.deleteMany({ policyId: { $in: policyIds }, actorUserId: { $in: users } });
    await SellerVerificationPolicyApproval.collection.deleteMany({ policyId: { $in: policyIds }, approvedBy: { $in: users } });
    await SellerVerificationPolicyRevision.collection.deleteMany({ policyId: { $in: policyIds }, createdBy: { $in: users } });
    await SellerVerificationPolicyIdentity.collection.deleteMany({ _id: { $in: policyIds }, createdBy: { $in: users } });
    await AuditEvent.collection.deleteMany({ actorUserId: { $in: users } });
    await AdminStepUpProof.collection.deleteMany({ proofHash: { $in: proofRecordIds } });
    await AccountSession.collection.deleteMany({ userId: { $in: users } });
    await AccessGrant.collection.deleteMany({ userId: { $in: users } });
    await UserAccount.collection.deleteMany({ _id: { $in: users } });
  }
});

after(() => mongoose.disconnect());
