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
