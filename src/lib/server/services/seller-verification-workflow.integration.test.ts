import assert from "node:assert/strict";
import { after, test } from "node:test";
import mongoose, {
  Types,
  type ClientSession,
} from "mongoose";

import { UserAccount } from "../models/user-account";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";
import { SellerApplication } from "../models/seller-application";

import {
  SellerVerificationPolicyIdentity,
  SellerVerificationPolicyRevision,
  SellerVerificationPolicyPublication,
  SellerVerificationPolicyApproval,
  SellerVerificationPolicyApprovalRevocation,
} from "../models/seller-verification-policy";

import {
  SellerVerificationSubjectRevision,
} from "../models/seller-verification-subject";

import {
  SellerVerificationEvidenceSubmission,
  SellerVerificationEvidenceReview,
} from "../models/seller-verification-evidence";

import {
  appendSellerVerificationPolicyRevision,
} from "./seller-verification-policy-service";

import {
  changeSellerVerificationPublication,
} from "./seller-verification-publication-service";

import {
  ensureSellerVerificationSubject,
} from "./seller-verification-subject-service";

import {
  submitSellerVerificationEvidence,
  createEvidenceSubmissionRepository,
} from "./seller-verification-evidence-submission-service";

import {
  reviewSellerVerificationEvidence,
  createEvidenceReviewRepository,
} from "./seller-verification-evidence-review-service";

import {
  assessSellerVerification,
} from "./seller-verification-assessment-service";

import {
  submitSellerApplication,
  startSellerApplicationReview,
  decideSellerApplicationReview,
} from "./seller-application-service";

function assertSafeDatabase() {
  const uri = process.env.MONGODB_URI;

  assert.ok(
    uri,
    "Integration test requires MONGODB_URI",
  );

  const parsed = new URL(uri);

  assert.ok(
    parsed.protocol === "mongodb:" &&
    ["localhost", "127.0.0.1", "[::1]"]
      .includes(parsed.hostname) &&
    parsed.pathname === "/manticore_test",
    "Only loopback manticore_test is allowed",
  );
}

const newId = () =>
  new Types.ObjectId().toHexString();

/**
 * Synthetic test-only authorization.
 * Never install this as a production adapter.
 */
async function testAuthorization(
  _context: unknown,
  session: ClientSession,
): Promise<boolean> {
  assert.equal(session.inTransaction(), true);
  return true;
}

test(
  "connected seller verification workflow preserves scope, history, rollback and assessment",
  async () => {
    assertSafeDatabase();

    const { connectToDatabase } =
      await import("../db");

    await connectToDatabase();

    assert.equal(
      mongoose.connection.name,
      "manticore_test",
    );

    await Promise.all([
      UserAccount.init(),
      AccessGrant.init(),
      AuditEvent.init(),
      SellerApplication.init(),
      SellerVerificationPolicyIdentity.init(),
      SellerVerificationPolicyRevision.init(),
      SellerVerificationPolicyPublication.init(),
      SellerVerificationPolicyApproval.init(),
      SellerVerificationPolicyApprovalRevocation.init(),
      SellerVerificationSubjectRevision.init(),
      SellerVerificationEvidenceSubmission.init(),
      SellerVerificationEvidenceReview.init(),
    ]);

    const applicant = new Types.ObjectId();
    const administrator = new Types.ObjectId();
    const approver = new Types.ObjectId();
    const foreign = new Types.ObjectId();

    const fixtureUsers = [
      applicant,
      administrator,
      approver,
      foreign,
    ];

    const applicantId = applicant.toHexString();
    const adminId = administrator.toHexString();

    const application = new Types.ObjectId();
    const applicationId = application.toHexString();

    const approvalId = new Types.ObjectId();

    const marketId =
      "test-workflow-" + newId();

    const scope = {
      marketId,
      sellerType: "business",
    };

    const requirements = [
      {
        requirementId: "test-identity",
        requiresExpiry: true,
        maxAgeDays: 30,
      },
      {
        requirementId: "test-business",
        requiresExpiry: false,
        maxAgeDays: null,
      },
    ];

    const applicantDeps = {
      resolveUserId: async () => applicantId,
    };

    const adminDeps = {
      resolveUserId: async () => adminId,
    };

    const publicationDeps = {
      ...adminDeps,
      authorizeInTransaction: testAuthorization,
    };

    const submissionRepository =
      createEvidenceSubmissionRepository();

    const reviewRepository =
      createEvidenceReviewRepository();

    const submissionDeps = {
      ...applicantDeps,
      repository: submissionRepository,
      authorizeSubmission: testAuthorization,
      validateGovernance: testAuthorization,
    };

    const reviewDeps = {
      ...adminDeps,
      repository: reviewRepository,
      authorizeReview: testAuthorization,
      validateGovernance: testAuthorization,
    };

    const assessmentDeps = {
      ...applicantDeps,
      authorizeAssessment: testAuthorization,
      validateGovernance: testAuthorization,
      validateAcceptedEvidence: testAuthorization,
    };

    const readApplication = async () => {
      const row =
        await SellerApplication.findById(application);

      assert.ok(row);
      return row;
    };

    const currentToken = async () =>
      (await readApplication()).updatedAt.toISOString();

    const evidenceCount = () =>
      SellerVerificationEvidenceSubmission
        .countDocuments({ applicationId });

    const reviewCount = async () => {
      const rows =
        await SellerVerificationEvidenceSubmission
          .find({ applicationId })
          .select({ _id: 1 });

      return SellerVerificationEvidenceReview
        .countDocuments({
          evidenceId: {
            $in: rows.map(row => row._id),
          },
        });
    };

    const evidenceAuditCount = () =>
      AuditEvent.countDocuments({
        actorUserId: { $in: fixtureUsers },
        scopeType: "seller_application",
        scopeId: applicationId,
        action: {
          $in: [
            "seller.verification.evidence_submitted",
            "seller.verification.evidence_accepted",
            "seller.verification.evidence_rejected",
            "seller.verification.evidence_revoked",
          ],
        },
      });

    const assessment = () =>
      assessSellerVerification(
        { applicationId },
        assessmentDeps,
      );

    async function expectStatuses(
      identity: string,
      business: string,
      satisfied: boolean,
    ) {
      const result = await assessment();

      assert.ok(result.ok, JSON.stringify(result));

      assert.equal(
        result.evidenceRequirementsMet,
        satisfied,
      );

      assert.deepEqual(result.requirements, [
        {
          requirementId: "test-identity",
          status: identity,
        },
        {
          requirementId: "test-business",
          status: business,
        },
      ]);

      assert.equal("approved" in result, false);
      assert.equal("assetRecordId" in result, false);

      return result;
    }

    async function submitAndStartReview() {
      const submitted =
        await submitSellerApplication({
          applicationId,
          expectedUpdatedAt: await currentToken(),
          businessName: "Synthetic Verification Business",
          sellerType: "business",
        }, applicantDeps);

      assert.ok(
        submitted.ok,
        JSON.stringify(submitted),
      );

      const started =
        await startSellerApplicationReview({
          applicationId,
          expectedUpdatedAt: await currentToken(),
        }, adminDeps);

      assert.ok(started.ok, JSON.stringify(started));
    }

    try {
      await UserAccount.create(
        fixtureUsers.map(user => ({
          _id: user,
          email:
            user.toHexString() + "@example.test",
          status: "active",
        })),
      );

      await AccessGrant.create({
        userId: administrator,
        role: "admin",
        grantedBy: approver,
      });

      await SellerApplication.create({
        _id: application,
        userId: applicant,
        businessName: "Synthetic Verification Business",
        sellerType: "business",
      });

      const candidate =
        await appendSellerVerificationPolicyRevision({
          ...scope,
          expectedRevision: 0,
          changeReason:
            "Synthetic connected workflow policy",
          requirements,
        }, adminDeps);

      assert.ok(
        candidate.ok,
        JSON.stringify(candidate),
      );

      const policyId = candidate.policyId;
      const approvedAt = new Date();

      // Test-only synthetic approval fixture.
      await SellerVerificationPolicyApproval.create({
        _id: approvalId,
        ...scope,
        policyId,
        policyRevision: 1,
        revisionId: candidate.revisionId,
        approvedBy: approver,
        governanceDecisionId: new Types.ObjectId(),
        approvedAt,
        expiresAt: new Date(
          approvedAt.getTime() + 86_400_000,
        ),
      });

      const publishCommand = {
        ...scope,
        action: "publish",
        expectedSequence: 0,
        revisionId: candidate.revisionId,
        approvalRecordId: approvalId.toHexString(),
        reason: "Synthetic workflow publication",
      };

      const published =
        await changeSellerVerificationPublication(
          publishCommand,
          publicationDeps,
        );

      assert.ok(
        published.ok,
        JSON.stringify(published),
      );

      assert.equal(
        published.publicationSequence,
        1,
      );

      const subject =
        await ensureSellerVerificationSubject({
          applicationId,
          marketId,
          expectedSubjectRevision: 0,
          expectedUpdatedAt: await currentToken(),
        }, {
          ...applicantDeps,
          authorizeMarket: testAuthorization,
        });

      assert.ok(subject.ok, JSON.stringify(subject));
      assert.equal(subject.subject.subjectRevision, 1);

      await expectStatuses("missing", "missing", false);

      assert.deepEqual(
        await assessSellerVerification(
          { applicationId },
          {
            ...assessmentDeps,
            resolveUserId: async () =>
              foreign.toHexString(),
          },
        ),
        { ok: false, code: "not_found" },
      );

      let publicationSequence = 1;

      async function submissionCommand(
        requirementId: string,
        expectedEvidenceRevision: number,
        assetRecordId = newId(),
      ) {
        return {
          applicationId,
          expectedUpdatedAt: await currentToken(),
          expectedSubjectRevision: 1,
          expectedPolicyId: policyId,
          expectedPolicyRevision: 1,
          expectedPublicationSequence:
            publicationSequence,
          expectedEvidenceRevision,
          requirementId,
          assetRecordId,
        };
      }

      const firstCommand =
        await submissionCommand("test-identity", 0);

      assert.deepEqual(
        await submitSellerVerificationEvidence(
          firstCommand,
          {
            ...submissionDeps,
            resolveUserId: async () =>
              foreign.toHexString(),
          },
        ),
        { ok: false, code: "not_found" },
      );

      assert.deepEqual(
        await submitSellerVerificationEvidence(
          firstCommand,
          {
            ...submissionDeps,
            authorizeSubmission: async () => false,
          },
        ),
        { ok: false, code: "authorization_denied" },
      );

      // Fail after the real evidence audit insert.
      // All transaction writes must roll back.
      const failedSubmission =
        await submitSellerVerificationEvidence(
          firstCommand,
          {
            ...submissionDeps,

            repository: {
              ...submissionRepository,

              appendAudit: async (
                ...args: Parameters<
                  typeof submissionRepository.appendAudit
                >
              ) => {
                await submissionRepository
                  .appendAudit(...args);

                throw new Error(
                  "Injected post-audit submission failure",
                );
              },
            },
          },
        );

      assert.deepEqual(
        failedSubmission,
        { ok: false, code: "unavailable" },
      );

      assert.equal(await evidenceCount(), 0);
      assert.equal(await evidenceAuditCount(), 0);

      assert.equal(
        await currentToken(),
        firstCommand.expectedUpdatedAt,
      );

      // Competing requests must not create duplicate
      // current evidence revisions.
      const competing = await Promise.all([
        submitSellerVerificationEvidence(
          firstCommand, submissionDeps,
        ),
        submitSellerVerificationEvidence(
          firstCommand, submissionDeps,
        ),
      ]);

      assert.equal(
        competing.filter(item => item.ok).length,
        1,
        JSON.stringify(competing),
      );

      assert.equal(
        competing.filter(item =>
          !item.ok && item.code === "conflict",
        ).length,
        1,
      );

      const first = competing.find(item => item.ok);

      assert.ok(first?.ok);
      assert.equal(first.evidenceRevision, 1);
      assert.equal(first.status, "pending");

      assert.equal(await evidenceCount(), 1);
      assert.equal(await evidenceAuditCount(), 1);

      await expectStatuses("pending", "missing", false);

      // Repeated latest assets cannot create new
      // evidence revisions.
      assert.deepEqual(
        await submitSellerVerificationEvidence(
          await submissionCommand(
            "test-identity",
            1,
            firstCommand.assetRecordId,
          ),
          submissionDeps,
        ),
        { ok: false, code: "conflict" },
      );

      const second =
        await submitSellerVerificationEvidence(
          await submissionCommand("test-business", 0),
          submissionDeps,
        );

      assert.ok(second.ok, JSON.stringify(second));
      assert.equal(second.evidenceRevision, 1);

      await expectStatuses("pending", "pending", false);

      await submitAndStartReview();

      type Decision = "accepted" | "rejected" | "revoked";

      async function reviewCommand(
        evidence: {
          evidenceId: string;
          evidenceRevision: number;
          requirementId: string;
        },
        status: Decision,
        expectedReviewSequence = 0,
      ) {
        return {
          applicationId,
          expectedUpdatedAt: await currentToken(),
          expectedSubjectRevision: 1,
          expectedPolicyId: policyId,
          expectedPolicyRevision: 1,

          expectedPublicationSequence:
            status === "revoked"
              ? null
              : publicationSequence,

          evidenceId: evidence.evidenceId,
          expectedEvidenceRevision:
            evidence.evidenceRevision,

          requirementId: evidence.requirementId,
          expectedReviewSequence,
          status,

          sourceRecordId: newId(),
          sourceVersion: 1,
          rationaleRecordId: newId(),

          expiresAt: status === "accepted"
            ? new Date(
                Date.now() + 86_400_000,
              ).toISOString()
            : null,
        };
      }

      const firstReviewCommand =
        await reviewCommand(first, "accepted");

      assert.deepEqual(
        await reviewSellerVerificationEvidence(
          firstReviewCommand,
          {
            ...reviewDeps,
            resolveUserId: async () => applicantId,
          },
        ),
        { ok: false, code: "forbidden" },
      );

      assert.deepEqual(
        await reviewSellerVerificationEvidence(
          firstReviewCommand,
          {
            ...reviewDeps,
            authorizeReview: async () => false,
          },
        ),
        { ok: false, code: "authorization_denied" },
      );

      assert.deepEqual(
        await reviewSellerVerificationEvidence(
          {
            ...firstReviewCommand,
            expiresAt: null,
          },
          reviewDeps,
        ),
        { ok: false, code: "expiry_required" },
      );

      // Verify rollback after the real review audit
      // has been written inside the transaction.
      assert.deepEqual(
        await reviewSellerVerificationEvidence(
          firstReviewCommand,
          {
            ...reviewDeps,

            repository: {
              ...reviewRepository,

              appendReviewAudit: async (
                ...args: Parameters<
                  typeof reviewRepository.appendReviewAudit
                >
              ) => {
                await reviewRepository
                  .appendReviewAudit(...args);

                throw new Error(
                  "Injected post-audit review failure",
                );
              },
            },
          },
        ),
        { ok: false, code: "unavailable" },
      );

      assert.equal(await reviewCount(), 0);
      assert.equal(await evidenceAuditCount(), 2);

      assert.equal(
        await currentToken(),
        firstReviewCommand.expectedUpdatedAt,
      );

      // Exactly one competing review may succeed.
      const reviewRace = await Promise.all([
        reviewSellerVerificationEvidence(
          firstReviewCommand, reviewDeps,
        ),
        reviewSellerVerificationEvidence(
          firstReviewCommand, reviewDeps,
        ),
      ]);

      assert.equal(
        reviewRace.filter(item => item.ok).length,
        1,
        JSON.stringify(reviewRace),
      );

      assert.equal(
        reviewRace.filter(item =>
          !item.ok && item.code === "conflict",
        ).length,
        1,
      );

      assert.equal(await reviewCount(), 1);

      await expectStatuses("accepted", "pending", false);

      const rejected =
        await reviewSellerVerificationEvidence(
          await reviewCommand(second, "rejected"),
          reviewDeps,
        );

      assert.ok(rejected.ok, JSON.stringify(rejected));

      await expectStatuses("accepted", "rejected", false);

      assert.deepEqual(
        await assessSellerVerification(
          { applicationId },
          {
            ...assessmentDeps,
            validateAcceptedEvidence: async () => false,
          },
        ),
        {
          ok: false,
          code: "evidence_validation_failed",
        },
      );

      // Return the application to the applicant through
      // the existing controlled correction workflow.
      const requested =
        await decideSellerApplicationReview({
          applicationId,
          expectedUpdatedAt: await currentToken(),
          decision: "needsInformation",
          feedbackCodes: ["businessNameCorrection"],
          decisionNote:
            "Synthetic replacement evidence request",
        }, adminDeps);

      assert.ok(
        requested.ok,
        JSON.stringify(requested),
      );

      const replacementIdentity =
        await submitSellerVerificationEvidence(
          await submissionCommand("test-identity", 1),
          submissionDeps,
        );

      assert.ok(
        replacementIdentity.ok,
        JSON.stringify(replacementIdentity),
      );

      assert.equal(
        replacementIdentity.evidenceRevision,
        2,
      );

      // Previous acceptance cannot satisfy a new revision.
      await expectStatuses("pending", "rejected", false);

      const replacementBusiness =
        await submitSellerVerificationEvidence(
          await submissionCommand("test-business", 1),
          submissionDeps,
        );

      assert.ok(
        replacementBusiness.ok,
        JSON.stringify(replacementBusiness),
      );

      assert.equal(
        replacementBusiness.evidenceRevision,
        2,
      );

      await expectStatuses("pending", "pending", false);

      await submitAndStartReview();

      // Historical submissions cannot receive a
      // review as though they were current.
      assert.deepEqual(
        await reviewSellerVerificationEvidence(
          await reviewCommand(first, "accepted"),
          reviewDeps,
        ),
        { ok: false, code: "conflict" },
      );

      const identityAccepted =
        await reviewSellerVerificationEvidence(
          await reviewCommand(
            replacementIdentity,
            "accepted",
          ),
          reviewDeps,
        );

      assert.ok(
        identityAccepted.ok,
        JSON.stringify(identityAccepted),
      );

      await expectStatuses("accepted", "pending", false);

      const businessAccepted =
        await reviewSellerVerificationEvidence(
          await reviewCommand(
            replacementBusiness,
            "accepted",
          ),
          reviewDeps,
        );

      assert.ok(
        businessAccepted.ok,
        JSON.stringify(businessAccepted),
      );

      const satisfied = await expectStatuses(
        "accepted",
        "accepted",
        true,
      );

      // Both authorized assessment roles receive
      // the same requirement statuses.
      const adminAssessment =
        await assessSellerVerification(
          { applicationId },
          {
            ...assessmentDeps,
            ...adminDeps,
          },
        );

      assert.ok(adminAssessment.ok);

      assert.deepEqual(
        adminAssessment.requirements,
        satisfied.requirements,
      );

      assert.equal(
        adminAssessment.evidenceRequirementsMet,
        true,
      );

      // Meeting evidence requirements must never
      // approve the seller or grant access.
      assert.equal(
        (await readApplication()).status,
        "underReview",
      );

      assert.equal(
        (await readApplication()).sellerProfileId,
        null,
      );

      assert.equal(
        await AccessGrant.countDocuments({
          userId: applicant,
          role: "seller",
        }),
        0,
      );

      const withdrawn =
        await changeSellerVerificationPublication({
          ...scope,
          action: "withdraw",
          expectedSequence: 1,
          reason: "Synthetic workflow withdrawal",
        }, publicationDeps);

      assert.ok(
        withdrawn.ok,
        JSON.stringify(withdrawn),
      );

      assert.equal(
        withdrawn.publicationSequence,
        2,
      );

      assert.deepEqual(
        await assessment(),
        { ok: false, code: "policy_unavailable" },
      );

      // Authorized revocation remains possible
      // after policy withdrawal.
      const revoked =
        await reviewSellerVerificationEvidence(
          await reviewCommand(
            replacementIdentity,
            "revoked",
            1,
          ),
          {
            ...reviewDeps,
            validateGovernance: undefined,
          },
        );

      assert.ok(revoked.ok, JSON.stringify(revoked));
      assert.equal(revoked.reviewSequence, 2);

      // Republish the same test policy under a new
      // publication sequence. Revoked evidence must
      // remain revoked rather than regain acceptance.
      const republished =
        await changeSellerVerificationPublication({
          ...publishCommand,
          expectedSequence: 2,
          reason: "Synthetic workflow republication",
        }, publicationDeps);

      assert.ok(
        republished.ok,
        JSON.stringify(republished),
      );

      publicationSequence =
        republished.publicationSequence;

      assert.equal(publicationSequence, 3);

      await expectStatuses(
        "revoked",
        "accepted",
        false,
      );

      // Verify immutable evidence and review history.
      const evidenceHistory =
        await SellerVerificationEvidenceSubmission
          .find({ applicationId })
          .sort({
            requirementId: 1,
            evidenceRevision: 1,
          });

      assert.equal(evidenceHistory.length, 4);

      assert.deepEqual(
        evidenceHistory
          .filter(row =>
            row.requirementId === "test-identity",
          )
          .map(row => row.evidenceRevision),
        [1, 2],
      );

      assert.deepEqual(
        evidenceHistory
          .filter(row =>
            row.requirementId === "test-business",
          )
          .map(row => row.evidenceRevision),
        [1, 2],
      );

      const revokedHistory =
        await SellerVerificationEvidenceReview
          .find({
            evidenceId:
              replacementIdentity.evidenceId,
          })
          .sort({ reviewSequence: 1 });

      assert.deepEqual(
        revokedHistory.map(row => row.reviewSequence),
        [1, 2],
      );

      assert.deepEqual(
        revokedHistory.map(row => row.status),
        ["accepted", "revoked"],
      );

      assert.equal(await evidenceCount(), 4);
      assert.equal(await reviewCount(), 5);
      assert.equal(await evidenceAuditCount(), 9);

      const audits = await AuditEvent.find({
        scopeType: "seller_application",
        scopeId: applicationId,
        action: {
          $in: [
            "seller.verification.evidence_submitted",
            "seller.verification.evidence_accepted",
            "seller.verification.evidence_rejected",
            "seller.verification.evidence_revoked",
          ],
        },
      });

      assert.equal(audits.length, 9);

      for (const audit of audits) {
        assert.equal(audit.outcome, "success");
        assert.ok(audit.requestId);

        const expectedActor =
          audit.action ===
            "seller.verification.evidence_submitted"
            ? applicantId
            : adminId;

        assert.equal(
          audit.actorUserId?.toString(),
          expectedActor,
        );
      }

      await assert.rejects(
        SellerVerificationEvidenceSubmission.updateOne(
          { _id: evidenceHistory[0]._id },
          { $set: { evidenceRevision: 99 } },
        ).exec(),
        /append-only/,
      );

      await assert.rejects(
        SellerVerificationEvidenceReview.deleteOne(
          { _id: revokedHistory[0]._id },
        ).exec(),
        /append-only/,
      );

      assert.equal(
        (await readApplication()).identityRevision,
        1,
      );

      assert.equal(
        (await readApplication()).sellerProfileId,
        null,
      );

      assert.equal(
        await AccessGrant.countDocuments({
          userId: applicant,
          role: "seller",
        }),
        0,
      );
    } finally {
      // Cleanup is restricted to this test's unique
      // application, market and account identifiers.
      const evidenceRows =
        await SellerVerificationEvidenceSubmission
          .find({ applicationId })
          .select({ _id: 1 });

      await SellerVerificationEvidenceReview
        .collection.deleteMany({
          evidenceId: {
            $in: evidenceRows.map(row => row._id),
          },
        });

      await SellerVerificationEvidenceSubmission
        .collection.deleteMany({
          applicationId: application,
        });

      await SellerVerificationSubjectRevision
        .collection.deleteMany({
          applicationId: application,
        });

      await SellerVerificationPolicyApprovalRevocation
        .collection.deleteMany({
          approvalRecordId: approvalId,
        });

      await SellerVerificationPolicyPublication
        .collection.deleteMany({ marketId });

      await SellerVerificationPolicyApproval
        .collection.deleteMany({ _id: approvalId });

      await SellerVerificationPolicyRevision
        .collection.deleteMany({ marketId });

      await SellerVerificationPolicyIdentity
        .collection.deleteMany({ marketId });

      await SellerApplication.collection.deleteMany({
        _id: application,
      });

      await AuditEvent.collection.deleteMany({
        actorUserId: { $in: fixtureUsers },
      });

      await AccessGrant.collection.deleteMany({
        userId: { $in: fixtureUsers },
      });

      await UserAccount.collection.deleteMany({
        _id: { $in: fixtureUsers },
      });
    }
  },
);

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

test("isolated workspace binds synthetic fixtures, canonical actors and agreement presentations", async () => {
  assertSafeDatabase();
  const { isSellerApplicationTestEnabled } = await import("../auth/seller-application-test-gate");
  const { seedSellerTestVerification } = await import("../scripts/seed-seller-test-verification");
  const { changeTestVerification, readTestVerificationWorkspace } = await import("./seller-test-verification-workspace");
  const { changeTestAgreement, readTestAgreementStatus } = await import("./seller-test-agreement-workspace");
  const { verificationFixture, syntheticMarket } = await import("./seller-test-verification-fixture");
  const { readSellerApprovalReadiness } = await import("./seller-approval-readiness");

  const [owner, author, publisher, other, missingScope] = Array.from({ length: 5 }, newId);
  const applicationId = newId();
  const actor = (id: string) => async () => id;
  if (!isSellerApplicationTestEnabled(process.env)) {
    assert.notEqual(process.env.MANTICORE_REQUIRE_POSITIVE_SELLER_WORKSPACE, "1",
      "The positive job requires the exact isolated seller test gate");
    assert.equal(await readSellerApprovalReadiness(applicationId, "applicant", { resolveUserId: actor(owner) }), null);
    assert.equal(await readTestVerificationWorkspace(applicationId, "applicant", { resolveUserId: actor(owner) }), null);
    assert.deepEqual(await changeTestAgreement({ action: "prepare", applicationId }, actor(owner)), { ok: false, code: "forbidden" });
    await assert.rejects(seedSellerTestVerification([author, publisher]), /exact isolated seller test database/);
    return;
  }

  const { SellerAgreementAcceptance, SellerAgreementPublication, SellerAgreementRevision } = await import("../models/seller-agreement");
  const { SellerTestAgreementPresentation } = await import("../models/seller-test-agreement-presentation");
  const { SellerProfile, Shop } = await import("../models/seller-shop");
  const { getPublicShopBySlug } = await import("./public-catalogue");
  const { claimSellerApprovalFence, readSellerApprovalFence } = await import("./seller-approval-fence");
  const { changeSellerAgreementPublication, createAgreementPublicationRepository } = await import("./seller-agreement-publication-service");
  const { setTimeout: delay } = await import("node:timers/promises");
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();

  const scope = { marketId: syntheticMarket, sellerType: "business" as const };
  const publicationRepo = createAgreementPublicationRepository();
  const readiness = (id = publisher, role: "admin" | "applicant" = "admin") =>
    readSellerApprovalReadiness(applicationId, role, { resolveUserId: actor(id) });
  const status = () => readTestAgreementStatus(applicationId, "applicant", actor(owner));
  const subjects = () => readTestVerificationWorkspace(applicationId, "applicant", { resolveUserId: actor(owner) });
  const verification = (command: object, id = owner) => changeTestVerification(command, { resolveUserId: actor(id) });
  const agreement = (command: object, id = owner) => changeTestAgreement(command, actor(id));
  const token = async () => {
    const row = await SellerApplication.findById(applicationId);
    assert.ok(row);
    return row.updatedAt.toISOString();
  };
  const target = async () => ({ applicationId, expectedUpdatedAt: await token() });
  const sample = async (key: "sample-a" | "sample-b") => ({
    ...await target(), action: "evidence", requirementId: "synthetic-identity", fixture: key,
  });
  const fixtures = ["business", "individual"].map(sellerType => verificationFixture(sellerType as "business" | "individual"));

  try {
    await UserAccount.create([owner, author, publisher, other, missingScope].map(_id => ({
      _id, email: _id + "@example.test", status: "active",
    })));
    await AccessGrant.create([author, publisher].map(userId => ({ userId, role: "admin", scopeId: null, grantedBy: author })));
    await AccessGrant.collection.insertOne({
      userId: new Types.ObjectId(missingScope), role: "admin", status: "active", grantedBy: new Types.ObjectId(author),
    });
    await SellerApplication.create({ _id: applicationId, userId: owner, businessName: "Fictional Workspace", sellerType: "business" });
    await seedSellerTestVerification([author, publisher]);
    await seedSellerTestVerification([author, publisher]);

    assert.equal((await subjects())?.canEstablish, true);
    assert.equal((await readiness(owner, "applicant"))?.subject, "missing");
    assert.equal(await readiness(publisher), null);

    const subject = { ...await target(), action: "subject", marketId: syntheticMarket };
    assert.deepEqual(await verification({ ...subject, marketId: "foreign-market" }), { ok: false, code: "invalid" });
    assert.deepEqual(await verification(subject, other), { ok: false, code: "forbidden" });
    assert.ok((await verification(subject)).ok);
    assert.equal((await subjects())?.policyRevision, 1);
    assert.deepEqual(await verification({ ...await sample("sample-a"), assetRecordId: newId() }), { ok: false, code: "invalid" });

    const firstSample = await sample("sample-a");
    const competingSamples = await Promise.all([verification(firstSample), verification(firstSample)]);
    assert.equal(competingSamples.filter(result => result.ok).length, 1);
    assert.equal((await subjects())?.requirements[0]?.status, "pending");
    assert.ok((await verification({ ...await sample("sample-a"), requirementId: "synthetic-business" })).ok);
    assert.equal((await readiness(owner, "applicant"))?.agreement, "unavailable");

    const makeCandidate = async (sequence: string) => {
      const result = await agreement({ action: "create", sellerType: "business", sequence, confirm: "yes" }, author);
      assert.ok(result.ok && "revision" in result, JSON.stringify(result));
      return result.revision;
    };
    const publishVersion = async (revisionId: string, sequence: string, id = publisher) =>
      agreement({ action: "publish", sellerType: "business", revisionId, sequence, confirm: "yes" }, id);

    const candidate = await makeCandidate("0");
    await delay(5100);
    assert.deepEqual(await publishVersion(candidate.agreementRevisionId, "0", author), { ok: false, code: "forbidden" });
    assert.ok((await publishVersion(candidate.agreementRevisionId, "0")).ok);
    assert.equal((await readiness(owner, "applicant"))?.agreement, "unaccepted");
    const prepared = await agreement({ action: "prepare", applicationId });
    assert.ok(prepared.ok && "prepared" in prepared, JSON.stringify(prepared));
    const assent = { action: "accept", applicationId, presentationId: prepared.prepared.presentationRecordId, confirm: "yes" };
    assert.equal(await SellerAgreementAcceptance.countDocuments({ applicationId }), 0);
    const issuance = await SellerTestAgreementPresentation.findById(assent.presentationId);
    assert.ok(issuance);
    await assert.rejects(issuance.save({ validateBeforeSave: false }), /append-only/);
    const badIssuance = new SellerTestAgreementPresentation({
      ...issuance.toObject(), validUntil: new Date(issuance.presentedAt.getTime() - 1),
    });
    await assert.rejects(badIssuance.save({ validateBeforeSave: false }), /Invalid synthetic presentation binding/);
    assert.deepEqual(await agreement(assent, other), { ok: false, code: "forbidden" });
    assert.deepEqual(await agreement({ ...assent, confirm: "no" }), { ok: false, code: "invalid" });
    assert.ok((await agreement(assent)).ok);
    assert.equal((await status())?.history[0]?.current, true);
    assert.equal((await agreement(assent)).ok, false);

    const canonical = await SellerAgreementAcceptance.findOne({ applicationId }).lean();
    assert.ok(canonical);
    await SellerAgreementAcceptance.collection.updateOne({ _id: canonical._id }, { $set: { signerUserId: new Types.ObjectId(other) } });
    assert.equal((await status())?.state, "invalid");
    assert.deepEqual((await status())?.history, []);
    await SellerAgreementAcceptance.collection.updateOne({ _id: canonical._id }, { $set: { signerUserId: canonical.signerUserId } });
    await SellerTestAgreementPresentation.collection.updateOne({ _id: issuance._id }, { $set: { feeTermsDigest: "0".repeat(64) } });
    assert.equal((await status())?.state, "invalid");
    await SellerTestAgreementPresentation.collection.updateOne({ _id: issuance._id }, { $set: { feeTermsDigest: issuance.feeTermsDigest } });

    // Put ten corrupt receipts ahead of the valid receipt in display order.
    // Exact current matching must never depend on the history page.
    const noise = Array.from({ length: 10 }, (_, index) => {
      return { ...canonical, _id: new Types.ObjectId(), subjectRevision: 100 + index,
        presentationRecordId: new Types.ObjectId(), acceptedAt: new Date(Date.now() + 1_000) };
    });
    await SellerAgreementAcceptance.collection.insertMany(noise);
    assert.equal((await status())?.state, "current");
    assert.deepEqual((await status())?.history, []);
    await SellerAgreementAcceptance.collection.deleteMany({ _id: { $in: noise.map(row => row._id) } });

    assert.ok((await submitSellerApplication({
      ...await target(), businessName: "Fictional Workspace", sellerType: "business",
    }, { resolveUserId: actor(owner) })).ok);
    assert.ok((await startSellerApplicationReview(await target(), { resolveUserId: actor(publisher) })).ok);
    const reject = { ...await target(), action: "review", requirementId: "synthetic-identity",
      decision: "rejected", reason: "replace-fixture", confirm: "yes" };
    assert.deepEqual(await verification(reject, missingScope), { ok: false, code: "forbidden" });
    assert.equal(await readiness(missingScope), null);
    await AccessGrant.collection.insertOne({
      userId: new Types.ObjectId(other), role: "admin", status: "active",
      scopeId: new Types.ObjectId(), grantedBy: new Types.ObjectId(author),
    });
    assert.equal(await readiness(other), null);
    assert.ok((await verification(reject, publisher)).ok);
    const decideEvidence = async (requirementId: string, decision: "accepted" | "revoked") =>
      verification({ ...await target(), action: "review", requirementId, decision,
        reason: decision === "accepted" ? "fixture-matches" : "invalidate-fixture", confirm: "yes" }, publisher);
    assert.ok((await decideEvidence("synthetic-business", "accepted")).ok);
    assert.ok((await decideSellerApplicationReview({
      ...await target(), decision: "needsInformation", decisionNote: "Replace the fictional identity sample",
      feedbackCodes: ["businessNameCorrection"],
    }, { resolveUserId: actor(publisher) })).ok);
    const latest = await subjects();
    assert.equal(latest?.requirements[0]?.status, "rejected");
    assert.deepEqual(latest?.requirements[0]?.fixtures, ["sample-b"]);
    assert.doesNotMatch(JSON.stringify(latest), /assetRecordId|rationaleRecordId|sourceRecordId|fictional identity sample/);
    assert.ok((await verification(await sample("sample-b"))).ok);
    assert.equal((await subjects())?.requirements[0]?.evidenceRevision, 2);

    assert.ok((await submitSellerApplication({
      ...await target(), businessName: "Fictional Workspace", sellerType: "business",
    }, { resolveUserId: actor(owner) })).ok);
    assert.ok((await startSellerApplicationReview(await target(), { resolveUserId: actor(publisher) })).ok);
    assert.ok((await decideEvidence("synthetic-identity", "accepted")).ok);
    const allTestCriteria = await readiness();
    assert.ok(allTestCriteria?.underReview && allTestCriteria.independentAdmin && allTestCriteria.applicantActive);
    assert.equal(allTestCriteria.subject, "current");
    assert.equal(allTestCriteria.policy, true);
    assert.equal(allTestCriteria.evidenceComplete, true);
    assert.equal(allTestCriteria.agreement, "current");
    assert.equal(allTestCriteria.approvalEnabled, false);
    assert.ok(allTestCriteria.blockers.includes("approval_step_up_unavailable"));
    assert.ok(allTestCriteria.blockers.includes("revocation_ordering_incomplete"));
    assert.doesNotMatch(JSON.stringify(allTestCriteria), /assetRecordId|rationaleRecordId|sourceRecordId|signerAuthorityRecordId/);

    await AccessGrant.create({ userId: owner, role: "admin", scopeId: null, grantedBy: author });
    assert.equal((await readiness(owner))?.independentAdmin, false);
    await AccessGrant.collection.updateOne({ userId: new Types.ObjectId(author) }, { $set: { status: "revoked" } });
    assert.equal(await readiness(author), null);
    await UserAccount.collection.updateOne({ _id: new Types.ObjectId(owner) }, { $set: { status: "suspended" } });
    assert.equal(await readiness(owner, "applicant"), null);
    assert.equal((await readiness())?.applicantActive, false);
    await UserAccount.collection.updateOne({ _id: new Types.ObjectId(owner) }, { $set: { status: "active" } });

    await SellerProfile.init();
    const duplicate = await SellerProfile.create({ ownerUserId: owner, slug: "workspace-test-" + owner, displayName: "Fictional draft" });
    assert.equal(duplicate.status, "draft");
    assert.ok((await readiness())?.blockers.includes("profile_already_exists"));
    await assert.rejects(
      SellerProfile.create({ ownerUserId: owner, slug: "workspace-second-" + owner, displayName: "Second fictional draft" }),
      { code: 11000 },
    );
    const privateShop = await Shop.create({ sellerId: duplicate._id, name: "Fictional draft shop", slug: "approval-test-" + owner });
    assert.equal(await getPublicShopBySlug(privateShop.slug), null);
    await Shop.collection.deleteOne({ _id: privateShop._id });
    await SellerProfile.collection.deleteMany({ ownerUserId: new Types.ObjectId(owner) });

    const applicationObjectId = new Types.ObjectId(applicationId);
    await SellerApplication.collection.updateOne({ _id: applicationObjectId }, { $inc: { identityRevision: 1 } });
    assert.equal((await readiness())?.subject, "stale");
    assert.equal((await readiness())?.agreement, "unavailable");
    await SellerApplication.collection.updateOne({ _id: applicationObjectId }, { $inc: { identityRevision: -1 } });

    const latestEvidence = await SellerVerificationEvidenceSubmission.findOne({
      applicationId, requirementId: "synthetic-identity",
    }).sort({ evidenceRevision: -1 }).lean();
    assert.ok(latestEvidence);
    const identityReview = await SellerVerificationEvidenceReview.findOne({ evidenceId: latestEvidence._id }).lean();
    assert.ok(identityReview);
    await SellerVerificationEvidenceReview.collection.updateOne({ _id: identityReview._id }, {
      $set: { expiresAt: new Date(identityReview.reviewedAt.getTime() + 1) },
    });
    await delay(5);
    assert.equal((await readiness())?.evidence[0]?.status, "expired");
    await SellerVerificationEvidenceReview.collection.updateOne({ _id: identityReview._id }, {
      $set: { expiresAt: identityReview.expiresAt },
    });
    assert.ok((await decideEvidence("synthetic-business", "revoked")).ok);
    assert.equal((await readiness())?.evidence[1]?.status, "revoked");

    const beforeWithdrawal = await publicationRepo.runTransaction(session => readSellerApprovalFence(scope, session));
    assert.ok(beforeWithdrawal);
    const aborted = await changeSellerAgreementPublication({
      ...scope, action: "withdraw", expectedSequence: 1, governanceDecisionId: newId(), reason: "Synthetic audit rollback check",
    }, {
      repository: { ...publicationRepo, appendAudit: async () => { throw new Error("Audit failure"); } },
      resolveUserId: actor(publisher),
      authorizeChange: async ({ publication }) => ({ validUntil: new Date(Date.parse(publication.recordedAt) + 60_000).toISOString() }),
    });
    assert.equal(aborted.ok, false);
    assert.equal(await publicationRepo.runTransaction(session => readSellerApprovalFence(scope, session)), beforeWithdrawal);
    assert.equal((await status())?.state, "current");

    const observed = Promise.withResolvers<void>();
    const resume = Promise.withResolvers<void>();
    const concurrentClaim = publicationRepo.runTransaction(async session => {
      if (await readSellerApprovalFence(scope, session) !== beforeWithdrawal) return false;
      observed.resolve();
      await resume.promise;
      return claimSellerApprovalFence(scope, beforeWithdrawal, session);
    });
    try {
      await Promise.race([observed.promise, concurrentClaim.then(() => {
        throw new Error("The competing transaction did not observe the expected fence revision");
      })]);
      assert.ok((await agreement({ action: "withdraw", sellerType: "business", sequence: "1", confirm: "yes" }, publisher)).ok);
    } finally {
      resume.resolve();
    }
    assert.equal(await concurrentClaim, false);
    const versionAfterWithdrawal = beforeWithdrawal + 1;
    assert.equal(await publicationRepo.runTransaction(session => readSellerApprovalFence(scope, session)), versionAfterWithdrawal);
    const competingClaims = await Promise.all([1, 2].map(() => publicationRepo.runTransaction(session =>
      claimSellerApprovalFence(scope, versionAfterWithdrawal, session))));
    assert.equal(competingClaims.filter(Boolean).length, 1);
    assert.equal((await readiness())?.agreement, "withdrawn");
    assert.equal((await status())?.history[0]?.current, false);
    assert.equal(await SellerProfile.countDocuments({ ownerUserId: owner }), 0);
    assert.equal(await AccessGrant.countDocuments({ userId: owner, role: "seller" }), 0);
  } finally {
    const app = new Types.ObjectId(applicationId);
    const users = [owner, author, publisher, other, missingScope].map(id => new Types.ObjectId(id));
    const policyIds = fixtures.map(item => new Types.ObjectId(item.policy.policyId));
    const evidence = await SellerVerificationEvidenceSubmission.find({ applicationId }).select({ _id: 1 }).lean();
    await SellerVerificationEvidenceReview.collection.deleteMany({ evidenceId: { $in: evidence.map(row => row._id) } });
    await SellerVerificationEvidenceSubmission.collection.deleteMany({ applicationId: app });
    await SellerVerificationSubjectRevision.collection.deleteMany({ applicationId: app });
    await SellerAgreementAcceptance.collection.deleteMany({ applicationId: app });
    await SellerTestAgreementPresentation.collection.deleteMany({ applicationId: app });
    await SellerAgreementPublication.collection.deleteMany({ marketId: syntheticMarket, actorUserId: { $in: users } });
    await SellerAgreementRevision.collection.deleteMany({ marketId: syntheticMarket, authorUserId: { $in: users } });
    await SellerVerificationPolicyPublication.collection.deleteMany({ policyId: { $in: policyIds }, actorUserId: { $in: users } });
    await SellerVerificationPolicyApproval.collection.deleteMany({ policyId: { $in: policyIds }, approvedBy: { $in: users } });
    await SellerVerificationPolicyRevision.collection.deleteMany({ policyId: { $in: policyIds }, createdBy: { $in: users } });
    await SellerVerificationPolicyIdentity.collection.deleteMany({ _id: { $in: policyIds }, createdBy: { $in: users } });
    await Shop.collection.deleteOne({ slug: "approval-test-" + owner });
    await SellerProfile.collection.deleteMany({ ownerUserId: new Types.ObjectId(owner) });
    await SellerApplication.collection.deleteMany({ _id: app });
    await AuditEvent.collection.deleteMany({ actorUserId: { $in: users } });
    await AccessGrant.collection.deleteMany({ userId: { $in: users } });
    await UserAccount.collection.deleteMany({ _id: { $in: users } });
  }
});
