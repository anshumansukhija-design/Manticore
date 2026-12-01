import "server-only";

import { model, models, Schema } from "mongoose";
import { z } from "zod";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);

const revision = z.number()
  .int()
  .positive()
  .max(Number.MAX_SAFE_INTEGER);

const identifierPattern =
  /^[a-z0-9]+(?:[-_.][a-z0-9]+)*$/;

const identifier = z.string()
  .min(1)
  .max(80)
  .regex(identifierPattern);

const utcTimestamp = z.string().refine(value => {
  try {
    return new Date(value).toISOString() === value;
  } catch {
    return false;
  }
});

const reviewStatuses = [
  "accepted",
  "rejected",
  "revoked",
] as const;

export const sellerVerificationEvidenceRecordSchema =
  z.object({
    evidenceId: objectId,
    applicationId: objectId,
    applicationVersion: revision,
    subjectRevision: revision,
    policyId: objectId,
    policyRevision: revision,
    requirementId: identifier,
    evidenceRevision: revision,
    userId: objectId,
    assetRecordId: objectId,
    submittedBy: objectId,
    submittedAt: utcTimestamp,
  }).strict();

export const sellerVerificationEvidenceReviewSchema =
  z.object({
    reviewRecordId: objectId,
    evidenceId: objectId,
    reviewSequence: revision,
    reviewerUserId: objectId,
    sourceRecordId: objectId,
    sourceVersion: revision,
    rationaleRecordId: objectId,
    status: z.enum(reviewStatuses),
    reviewedAt: utcTimestamp,
    expiresAt: utcTimestamp.nullable(),
  }).strict().refine(record =>
    record.status === "accepted"
      ? record.expiresAt === null ||
        Date.parse(record.expiresAt) >
          Date.parse(record.reviewedAt)
      : record.expiresAt === null,
  );

const projectionSchema = z.object({
  submission: sellerVerificationEvidenceRecordSchema,
  latestReview: sellerVerificationEvidenceReviewSchema.nullable(),
  evaluatedAt: utcTimestamp,
}).strict();

export type SellerVerificationEvidenceProjection =
  | {
      ok: true;
      evidence: {
        evidenceId: string;
        applicationId: string;
        applicationVersion: number;
        subjectRevision: number;
        policyId: string;
        policyRevision: number;
        requirementId: string;
        status: "pending" | "accepted" | "rejected" | "revoked";
        reviewedAt: string | null;
        expiresAt: string | null;
        reviewRecordId: string | null;
      };
    }
  | {
      ok: false;
      code: "invalid" | "review_mismatch" | "review_conflict";
    };

/**
 * Structural projection of trusted server records only.
 *
 * Current evidence and latest review must be selected
 * by an authoritative repository.
 *
 * Asset safety, source authenticity, ownership,
 * authorization and transition ordering remain mandatory.
 *
 * This function does not authorize seller approval.
 */
export function projectSellerVerificationEvidence(
  input: unknown,
): SellerVerificationEvidenceProjection {
  const parsed = projectionSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const {
    submission,
    latestReview,
    evaluatedAt,
  } = parsed.data;

  const now = Date.parse(evaluatedAt);
  const submitted = Date.parse(submission.submittedAt);

  if (submitted > now) {
    return { ok: false, code: "invalid" };
  }

  if (latestReview) {
    if (latestReview.evidenceId !== submission.evidenceId) {
      return { ok: false, code: "review_mismatch" };
    }

    if (
      latestReview.reviewerUserId === submission.userId ||
      latestReview.reviewerUserId === submission.submittedBy
    ) {
      return { ok: false, code: "review_conflict" };
    }

    const reviewed = Date.parse(latestReview.reviewedAt);

    if (reviewed < submitted || reviewed > now) {
      return { ok: false, code: "invalid" };
    }
  }

  return {
    ok: true,
    evidence: {
      evidenceId: submission.evidenceId,
      applicationId: submission.applicationId,
      applicationVersion: submission.applicationVersion,
      subjectRevision: submission.subjectRevision,
      policyId: submission.policyId,
      policyRevision: submission.policyRevision,
      requirementId: submission.requirementId,
      status: latestReview?.status ?? "pending",
      reviewedAt: latestReview?.reviewedAt ?? null,
      expiresAt: latestReview?.expiresAt ?? null,
      reviewRecordId: latestReview?.reviewRecordId ?? null,
    },
  };
}

function requiredReference(ref?: string) {
  return {
    type: Schema.Types.ObjectId,
    required: true,
    immutable: true,
    ...(ref ? { ref } : {}),
  };
}

function requiredRevision() {
  return {
    type: Number,
    required: true,
    min: 1,
    max: Number.MAX_SAFE_INTEGER,
    validate: Number.isSafeInteger,
    immutable: true,
  };
}

function requiredDate() {
  return {
    type: Date,
    required: true,
    immutable: true,
  };
}

function canonicalDate(value: unknown): string | null {
  return value instanceof Date &&
    Number.isFinite(value.getTime())
    ? value.toISOString()
    : null;
}

const submissionSchema = new Schema({
  applicationId: requiredReference("SellerApplication"),
  applicationVersion: requiredRevision(),
  subjectRevision: requiredRevision(),
  policyId: requiredReference("SellerVerificationPolicyIdentity"),
  policyRevision: requiredRevision(),

  requirementId: {
    type: String,
    required: true,
    maxlength: 80,
    match: identifierPattern,
    immutable: true,
  },

  evidenceRevision: requiredRevision(),
  userId: requiredReference("UserAccount"),

  // Opaque reference only; storage is not implemented.
  assetRecordId: requiredReference(),

  submittedBy: requiredReference("UserAccount"),
  submittedAt: requiredDate(),
}, {
  timestamps: true,
  strict: "throw",
});

submissionSchema.pre("validate", function () {
  const parsed =
    sellerVerificationEvidenceRecordSchema.safeParse({
      evidenceId: this._id?.toString(),
      applicationId: this.applicationId?.toString(),
      applicationVersion: this.applicationVersion,
      subjectRevision: this.subjectRevision,
      policyId: this.policyId?.toString(),
      policyRevision: this.policyRevision,
      requirementId: this.requirementId,
      evidenceRevision: this.evidenceRevision,
      userId: this.userId?.toString(),
      assetRecordId: this.assetRecordId?.toString(),
      submittedBy: this.submittedBy?.toString(),
      submittedAt: canonicalDate(this.submittedAt),
    });

  if (!parsed.success) {
    this.invalidate(
      "evidenceRevision",
      "Invalid verification evidence submission.",
    );
  }
});

submissionSchema.index({
  applicationId: 1,
  applicationVersion: 1,
  subjectRevision: 1,
  policyId: 1,
  policyRevision: 1,
  requirementId: 1,
  evidenceRevision: 1,
}, {
  unique: true,
});

submissionSchema.index({
  userId: 1,
  applicationId: 1,
  subjectRevision: 1,
});

const reviewSchema = new Schema({
  evidenceId: requiredReference(
    "SellerVerificationEvidenceSubmission",
  ),

  reviewSequence: requiredRevision(),
  reviewerUserId: requiredReference("UserAccount"),

  // References to future protected source records.
  sourceRecordId: requiredReference(),
  sourceVersion: requiredRevision(),
  rationaleRecordId: requiredReference(),

  status: {
    type: String,
    enum: reviewStatuses,
    required: true,
    immutable: true,
  },

  reviewedAt: requiredDate(),

  expiresAt: {
    type: Date,
    default: null,
    immutable: true,
  },
}, {
  timestamps: true,
  strict: "throw",
});

reviewSchema.pre("validate", function () {
  const parsed =
    sellerVerificationEvidenceReviewSchema.safeParse({
      reviewRecordId: this._id?.toString(),
      evidenceId: this.evidenceId?.toString(),
      reviewSequence: this.reviewSequence,
      reviewerUserId: this.reviewerUserId?.toString(),
      sourceRecordId: this.sourceRecordId?.toString(),
      sourceVersion: this.sourceVersion,
      rationaleRecordId: this.rationaleRecordId?.toString(),
      status: this.status,
      reviewedAt: canonicalDate(this.reviewedAt),
      expiresAt: canonicalDate(this.expiresAt),
    });

  if (!parsed.success) {
    this.invalidate(
      "reviewSequence",
      "Invalid verification evidence review.",
    );
  }
});

reviewSchema.index(
  { evidenceId: 1, reviewSequence: 1 },
  { unique: true },
);

reviewSchema.index({
  reviewerUserId: 1,
  reviewedAt: -1,
});

const appendOnlyError =
  "Verification evidence records are append-only.";

function protectAppendOnly(schema: Schema) {
  schema.pre("save", function () {
    if (!this.isNew) {
      throw new Error(appendOnlyError);
    }
  });

  schema.pre([
    "updateOne",
    "updateMany",
    "findOneAndUpdate",
    "replaceOne",
    "findOneAndReplace",
    "deleteOne",
    "deleteMany",
    "findOneAndDelete",
  ], function () {
    throw new Error(appendOnlyError);
  });

  schema.pre(
    "deleteOne",
    { document: true, query: false },
    function () {
      throw new Error(appendOnlyError);
    },
  );

  schema.pre("bulkWrite", function () {
    throw new Error(appendOnlyError);
  });
}

protectAppendOnly(submissionSchema);
protectAppendOnly(reviewSchema);

/**
 * Immutable submission revisions.
 * No current-evidence pointer or live writer exists.
 */
export const SellerVerificationEvidenceSubmission =
  models.SellerVerificationEvidenceSubmission ??
  model(
    "SellerVerificationEvidenceSubmission",
    submissionSchema,
  );

/**
 * Immutable review events.
 * Validation does not establish reviewer authorization
 * or source authenticity.
 */
export const SellerVerificationEvidenceReview =
  models.SellerVerificationEvidenceReview ??
  model(
    "SellerVerificationEvidenceReview",
    reviewSchema,
  );
