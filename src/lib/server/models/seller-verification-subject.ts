import "server-only";

import {
  model,
  models,
  Schema,
} from "mongoose";

import { z } from "zod";

import {
  sellerVerificationPolicySchema,
} from "../auth/seller-verification-policy";

const objectId =
  z.string().regex(/^[a-f0-9]{24}$/);

const revision = z.number()
  .int()
  .positive()
  .max(Number.MAX_SAFE_INTEGER);

const utcTimestamp = z.string().refine(value => {
  try {
    return new Date(value).toISOString() === value;
  } catch {
    return false;
  }
});

export const sellerVerificationSubjectSchema =
  z.object({
    applicationId: objectId,
    applicationVersion: revision,
    subjectRevision: revision,

    marketId:
      sellerVerificationPolicySchema.shape.marketId,

    sellerType:
      sellerVerificationPolicySchema.shape.sellerType,
  }).strict();

export const sellerVerificationSubjectRecordSchema =
  sellerVerificationSubjectSchema.extend({
    userId: objectId,
    createdBy: objectId,
    sourceIdentityRevision: revision,
    sourceApplicationUpdatedAt: utcTimestamp,
  }).strict();

export type SellerVerificationSubject =
  z.infer<typeof sellerVerificationSubjectSchema>;

/**
 * Restrict trusted subject records to the evaluator
 * contract. Actor and provenance metadata remain private.
 *
 * This is structural projection only. It does not prove
 * ownership, current identity, authorization or approval.
 */
export function projectSellerVerificationSubject(
  input: unknown,
): SellerVerificationSubject | null {
  const parsed =
    sellerVerificationSubjectRecordSchema.safeParse(
      input,
    );

  if (!parsed.success) {
    return null;
  }

  const {
    applicationId,
    applicationVersion,
    subjectRevision,
    marketId,
    sellerType,
  } = parsed.data;

  return {
    applicationId,
    applicationVersion,
    subjectRevision,
    marketId,
    sellerType,
  };
}

const identifierPattern =
  /^[a-z0-9]+(?:[-_.][a-z0-9]+)*$/;

const subjectSchema = new Schema({
  applicationId: {
    type: Schema.Types.ObjectId,
    ref: "SellerApplication",
    required: true,
    immutable: true,
  },

  applicationVersion: {
    type: Number,
    required: true,
    min: 1,
    max: Number.MAX_SAFE_INTEGER,
    validate: Number.isSafeInteger,
    immutable: true,
  },

  subjectRevision: {
    type: Number,
    required: true,
    min: 1,
    max: Number.MAX_SAFE_INTEGER,
    validate: Number.isSafeInteger,
    immutable: true,
  },

  userId: {
    type: Schema.Types.ObjectId,
    ref: "UserAccount",
    required: true,
    immutable: true,
  },

  marketId: {
    type: String,
    required: true,
    maxlength: 80,
    match: identifierPattern,
    immutable: true,
  },

  sellerType: {
    type: String,
    enum: ["individual", "business"],
    required: true,
    immutable: true,
  },

  sourceIdentityRevision: {
    type: Number,
    required: true,
    min: 1,
    max: Number.MAX_SAFE_INTEGER,
    validate: Number.isSafeInteger,
    immutable: true,
  },

  sourceApplicationUpdatedAt: {
    type: Date,
    required: true,
    immutable: true,
  },

  createdBy: {
    type: Schema.Types.ObjectId,
    ref: "UserAccount",
    required: true,
    immutable: true,
  },
}, {
  timestamps: true,
  strict: "throw",
});

subjectSchema.pre("validate", function () {
  const sourceTimestamp =
    this.sourceApplicationUpdatedAt;

  const parsed =
    sellerVerificationSubjectRecordSchema.safeParse({
      applicationId:
        this.applicationId?.toString(),

      applicationVersion:
        this.applicationVersion,

      subjectRevision:
        this.subjectRevision,

      userId: this.userId?.toString(),

      marketId: this.marketId,
      sellerType: this.sellerType,

      sourceIdentityRevision:
        this.sourceIdentityRevision,

      sourceApplicationUpdatedAt:
        sourceTimestamp instanceof Date &&
        Number.isFinite(sourceTimestamp.getTime())
          ? sourceTimestamp.toISOString()
          : null,

      createdBy:
        this.createdBy?.toString(),
    });

  if (!parsed.success) {
    this.invalidate(
      "subjectRevision",
      "Invalid verification subject record.",
    );
  }
});

subjectSchema.index(
  {
    applicationId: 1,
    subjectRevision: 1,
  },
  { unique: true },
);

subjectSchema.index({
  userId: 1,
  applicationId: 1,
  subjectRevision: -1,
});

const appendOnlyError =
  "Verification subjects are append-only.";

subjectSchema.pre("save", function () {
  if (!this.isNew) {
    throw new Error(appendOnlyError);
  }
});

subjectSchema.pre([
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

subjectSchema.pre(
  "deleteOne",
  { document: true, query: false },
  function () {
    throw new Error(appendOnlyError);
  },
);

subjectSchema.pre("bulkWrite", function () {
  throw new Error(appendOnlyError);
});

/**
 * Immutable verification subject foundation.
 *
 * Future services must derive ownership, application
 * identity, market and version from authoritative storage.
 *
 * Model validation is not an authorization boundary.
 * Consecutive revisions and current subject selection
 * require transactional enforcement.
 *
 * No subject grants seller or shop access.
 */
export const SellerVerificationSubjectRevision =
  models.SellerVerificationSubjectRevision ??
  model(
    "SellerVerificationSubjectRevision",
    subjectSchema,
  );
