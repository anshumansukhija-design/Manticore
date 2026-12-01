import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose, { Types } from "mongoose";

import {
  SellerVerificationEvidenceSubmission,
  SellerVerificationEvidenceReview,
  projectSellerVerificationEvidence,
} from "./seller-verification-evidence";

import {
  evaluateSellerVerificationRequirements,
} from "../auth/seller-verification-policy";

const newId = () => new Types.ObjectId().toHexString();

const evidenceId = newId();
const applicant = newId();
const reviewer = newId();
const evaluatedAt = "2026-12-01T00:00:00.000Z";

const submission = {
  evidenceId,
  applicationId: newId(),
  applicationVersion: 1,
  subjectRevision: 1,
  policyId: newId(),
  policyRevision: 1,
  requirementId: "test-evidence",
  evidenceRevision: 1,
  userId: applicant,
  assetRecordId: newId(),
  submittedBy: applicant,
  submittedAt: "2026-11-28T00:00:00.000Z",
};

const review = {
  reviewRecordId: newId(),
  evidenceId,
  reviewSequence: 1,
  reviewerUserId: reviewer,
  sourceRecordId: newId(),
  sourceVersion: 1,
  rationaleRecordId: newId(),
  status: "accepted",
  reviewedAt: "2026-11-29T00:00:00.000Z",
  expiresAt: "2027-01-01T00:00:00.000Z",
};

function submissionFixture() {
  const { evidenceId, ...record } = submission;
  return {
    ...record,
    _id: evidenceId,
    submittedAt: new Date(record.submittedAt),
  };
}

function reviewFixture() {
  const { reviewRecordId, ...record } = review;
  return {
    ...record,
    _id: reviewRecordId,
    reviewedAt: new Date(record.reviewedAt),
    expiresAt: new Date(record.expiresAt),
  };
}

function validationError(error: unknown) {
  return error instanceof mongoose.Error.ValidationError;
}

test("evidence submission retains exact scoped provenance", async () => {
  const doc = new SellerVerificationEvidenceSubmission(
    submissionFixture(),
  );

  await doc.validate();

  assert.equal(doc.applicationId.toString(), submission.applicationId);
  assert.equal(doc.assetRecordId.toString(), submission.assetRecordId);
  assert.equal(doc.evidenceRevision, 1);
  assert.equal(doc.subjectRevision, 1);
});

test("submission rejects malformed scope and missing references", async () => {
  for (const changes of [
    { applicationId: null },
    { applicationVersion: 0 },
    { subjectRevision: 1.5 },
    { policyId: null },
    { policyRevision: -1 },
    { evidenceRevision: 0 },
    { evidenceRevision: Number.MAX_SAFE_INTEGER + 1 },
    { requirementId: "../invalid" },
    { userId: null },
    { assetRecordId: null },
    { submittedBy: null },
    { submittedAt: null },
  ]) {
    await assert.rejects(
      new SellerVerificationEvidenceSubmission({
        ...submissionFixture(),
        ...changes,
      }).validate(),
      validationError,
    );
  }
});

test("review retains accountable reviewer and source references", async () => {
  const doc = new SellerVerificationEvidenceReview(
    reviewFixture(),
  );

  await doc.validate();

  assert.equal(doc.reviewerUserId.toString(), reviewer);
  assert.equal(doc.sourceRecordId.toString(), review.sourceRecordId);
  assert.equal(doc.rationaleRecordId.toString(), review.rationaleRecordId);
  assert.equal(doc.status, "accepted");
});

test("reviews reject invalid decisions and chronology", async () => {
  for (const changes of [
    { evidenceId: null },
    { reviewerUserId: null },
    { sourceRecordId: null },
    { sourceVersion: 0 },
    { rationaleRecordId: null },
    { reviewSequence: 0 },
    { status: "approved" },
    { status: "pending" },
    { reviewedAt: null },
    { expiresAt: new Date(review.reviewedAt) },
    { status: "revoked" },
    { status: "rejected" },
  ]) {
    await assert.rejects(
      new SellerVerificationEvidenceReview({
        ...reviewFixture(),
        ...changes,
      }).validate(),
      validationError,
    );
  }
});

test("nonaccepted reviews have no acceptance expiry", async () => {
  for (const status of ["rejected", "revoked"]) {
    await new SellerVerificationEvidenceReview({
      ...reviewFixture(),
      status,
      expiresAt: null,
    }).validate();
  }
});

test("evidence models reject sensitive data and injected authority", () => {
  for (const changes of [
    { documentData: "synthetic-value" },
    { bankAccount: "synthetic-value" },
    { identityNumber: "synthetic-value" },
    { storageUrl: "https://example.test/private" },
    { approved: true },
    { providerSecret: "synthetic-value" },
    { role: "admin" },
  ]) {
    assert.throws(
      () => new SellerVerificationEvidenceSubmission({
        ...submissionFixture(),
        ...changes,
      }),
    );

    assert.throws(
      () => new SellerVerificationEvidenceReview({
        ...reviewFixture(),
        ...changes,
      }),
    );
  }
});

test("submission and review revision indexes are unique", () => {
  assert.ok(
    SellerVerificationEvidenceSubmission.schema
      .indexes()
      .some(([keys, options]) =>
        keys.applicationId === 1 &&
        keys.applicationVersion === 1 &&
        keys.subjectRevision === 1 &&
        keys.policyId === 1 &&
        keys.policyRevision === 1 &&
        keys.requirementId === 1 &&
        keys.evidenceRevision === 1 &&
        options.unique === true,
      ),
  );

  assert.ok(
    SellerVerificationEvidenceReview.schema
      .indexes()
      .some(([keys, options]) =>
        keys.evidenceId === 1 &&
        keys.reviewSequence === 1 &&
        options.unique === true,
      ),
  );
});

test("evidence and review history block ordinary mutation", async () => {
  for (const Model of [
    SellerVerificationEvidenceSubmission,
    SellerVerificationEvidenceReview,
  ]) {
    await assert.rejects(
      Model.updateOne(
        {},
        { $set: { updatedAt: new Date() } },
      ).exec(),
      /append-only/,
    );

    await assert.rejects(
      Model.deleteMany({}).exec(),
      /append-only/,
    );
  }
});

test("evidence without review remains pending", () => {
  const result = projectSellerVerificationEvidence({
    submission,
    latestReview: null,
    evaluatedAt,
  });

  assert.ok(result.ok);
  assert.equal(result.evidence.status, "pending");
  assert.equal(result.evidence.reviewRecordId, null);
  assert.equal(result.evidence.reviewedAt, null);
});

test("review projection excludes protected metadata", () => {
  const result = projectSellerVerificationEvidence({
    submission,
    latestReview: review,
    evaluatedAt,
  });

  assert.ok(result.ok);

  assert.deepEqual(
    Object.keys(result.evidence).sort(),
    [
      "evidenceId",
      "applicationId",
      "applicationVersion",
      "subjectRevision",
      "policyId",
      "policyRevision",
      "requirementId",
      "status",
      "reviewedAt",
      "expiresAt",
      "reviewRecordId",
    ].sort(),
  );

  assert.equal(result.evidence.status, "accepted");
  assert.equal(result.evidence.reviewRecordId, review.reviewRecordId);
});

test("foreign review cannot authorize a submission", () => {
  assert.deepEqual(
    projectSellerVerificationEvidence({
      submission,
      latestReview: {
        ...review,
        evidenceId: newId(),
      },
      evaluatedAt,
    }),
    { ok: false, code: "review_mismatch" },
  );
});

test("applicant and submitter cannot review their own evidence", () => {
  const otherSubmitter = newId();

  for (const reviewerUserId of [applicant, otherSubmitter]) {
    assert.deepEqual(
      projectSellerVerificationEvidence({
        submission: {
          ...submission,
          submittedBy: otherSubmitter,
        },
        latestReview: {
          ...review,
          reviewerUserId,
        },
        evaluatedAt,
      }),
      { ok: false, code: "review_conflict" },
    );
  }
});

test("future submissions and invalid review chronology fail closed", () => {
  for (const reviewedAt of [
    "2026-11-27T00:00:00.000Z",
    "2026-12-02T00:00:00.000Z",
  ]) {
    assert.deepEqual(
      projectSellerVerificationEvidence({
        submission,
        latestReview: { ...review, reviewedAt },
        evaluatedAt,
      }),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(
    projectSellerVerificationEvidence({
      submission: {
        ...submission,
        submittedAt: "2026-12-02T00:00:00.000Z",
      },
      latestReview: null,
      evaluatedAt,
    }),
    { ok: false, code: "invalid" },
  );
});

test("projection rejects injected authority and raw data", () => {
  for (const changes of [
    { approved: true },
    { sourceVerified: true },
    { documentData: "synthetic-value" },
  ]) {
    assert.deepEqual(
      projectSellerVerificationEvidence({
        submission,
        latestReview: { ...review, ...changes },
        evaluatedAt,
      }),
      { ok: false, code: "invalid" },
    );
  }
});

function evaluate(
  evidence: unknown[],
  overrides: Record<string, unknown> = {},
  time = evaluatedAt,
) {
  return evaluateSellerVerificationRequirements({
    subject: {
      applicationId: submission.applicationId,
      applicationVersion: submission.applicationVersion,
      subjectRevision: submission.subjectRevision,
      marketId: "test-market",
      sellerType: "business",
      ...overrides,
    },

    policy: {
      policyId: submission.policyId,
      policyRevision: submission.policyRevision,
      marketId: "test-market",
      sellerType: "business",
      requirements: [{
        requirementId: submission.requirementId,
        requiresExpiry: true,
        maxAgeDays: 365,
      }],
    },

    evidence,
    evaluatedAt: time,
  });
}

test("accepted evidence integrates with verification evaluator", () => {
  const result = projectSellerVerificationEvidence({
    submission,
    latestReview: review,
    evaluatedAt,
  });

  assert.ok(result.ok);

  assert.deepEqual(
    evaluate([result.evidence]),
    {
      ok: true,
      evidenceRequirementsMet: true,
      requirements: [{
        requirementId: submission.requirementId,
        status: "accepted",
      }],
    },
  );
});

test("replacement evidence does not inherit historical acceptance", () => {
  const replacement = {
    ...submission,
    evidenceId: newId(),
    evidenceRevision: 2,
    assetRecordId: newId(),
  };

  assert.deepEqual(
    projectSellerVerificationEvidence({
      submission: replacement,
      latestReview: review,
      evaluatedAt,
    }),
    { ok: false, code: "review_mismatch" },
  );

  const result = projectSellerVerificationEvidence({
    submission: replacement,
    latestReview: null,
    evaluatedAt,
  });

  assert.ok(result.ok);

  assert.deepEqual(
    evaluate([result.evidence]),
    {
      ok: true,
      evidenceRequirementsMet: false,
      requirements: [{
        requirementId: submission.requirementId,
        status: "pending",
      }],
    },
  );
});

test("foreign applications and subject revisions reject accepted evidence", () => {
  const result = projectSellerVerificationEvidence({
    submission,
    latestReview: review,
    evaluatedAt,
  });

  assert.ok(result.ok);

  for (const changes of [
    { applicationId: newId() },
    { applicationVersion: 2 },
    { subjectRevision: 2 },
  ]) {
    assert.deepEqual(
      evaluate([result.evidence], changes),
      { ok: false, code: "evidence_mismatch" },
    );
  }
});

test("expired and revoked evidence cannot satisfy requirements", () => {
  const expired = projectSellerVerificationEvidence({
    submission,
    latestReview: review,
    evaluatedAt: review.expiresAt,
  });

  assert.ok(expired.ok);

  assert.deepEqual(
    evaluate([expired.evidence], {}, review.expiresAt),
    {
      ok: true,
      evidenceRequirementsMet: false,
      requirements: [{
        requirementId: submission.requirementId,
        status: "expired",
      }],
    },
  );

  const revoked = projectSellerVerificationEvidence({
    submission,
    latestReview: {
      ...review,
      reviewRecordId: newId(),
      reviewSequence: 2,
      status: "revoked",
      reviewedAt: evaluatedAt,
      expiresAt: null,
    },
    evaluatedAt,
  });

  assert.ok(revoked.ok);

  assert.deepEqual(
    evaluate([revoked.evidence]),
    {
      ok: true,
      evidenceRequirementsMet: false,
      requirements: [{
        requirementId: submission.requirementId,
        status: "revoked",
      }],
    },
  );
});
