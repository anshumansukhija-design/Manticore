import "server-only";

import { model, models, Schema } from "mongoose";
import {
  sellerVerificationPolicySchema,
  sellerVerificationPublicationSchema,
  sellerVerificationApprovalSchema,
  sellerVerificationApprovalRevocationSchema,
} from "../auth/seller-verification-policy";

const identifierPattern =
  /^[a-z0-9]+(?:[-_.][a-z0-9]+)*$/;

const sellerTypes = [
  "individual",
  "business",
] as const;

const appendOnlyError =
  "Verification policy records are append-only.";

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

const identitySchema = new Schema({
  marketId: {
    type: String,
    required: true,
    maxlength: 80,
    match: identifierPattern,
    immutable: true,
  },

  sellerType: {
    type: String,
    enum: sellerTypes,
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

identitySchema.index(
  { marketId: 1, sellerType: 1 },
  { unique: true },
);

protectAppendOnly(identitySchema);

const requirementSchema = new Schema({
  requirementId: {
    type: String,
    required: true,
    maxlength: 80,
    match: identifierPattern,
  },

  requiresExpiry: {
    type: Boolean,
    required: true,
  },

  maxAgeDays: {
    type: Number,
    min: 1,
    max: 36500,
    default: null,
    validate: {
      validator: (value: number | null) =>
        value === null || Number.isSafeInteger(value),
      message: "Invalid reverification interval.",
    },
  },
}, {
  _id: false,
  strict: "throw",
});

const revisionSchema = new Schema({
  policyId: {
    type: Schema.Types.ObjectId,
    ref: "SellerVerificationPolicyIdentity",
    required: true,
    immutable: true,
  },

  policyRevision: {
    type: Number,
    required: true,
    min: 1,
    max: Number.MAX_SAFE_INTEGER,
    validate: Number.isSafeInteger,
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
    enum: sellerTypes,
    required: true,
    immutable: true,
  },

  requirements: {
    type: [requirementSchema],
    required: true,
    immutable: true,
  },

  createdBy: {
    type: Schema.Types.ObjectId,
    ref: "UserAccount",
    required: true,
    immutable: true,
  },

  changeReason: {
    type: String,
    required: true,
    trim: true,
    minlength: 8,
    maxlength: 500,
    immutable: true,
    validate: {
      validator: (value: string) =>
        Array.from(value).every(
          char =>
            char.charCodeAt(0) >= 32 &&
            char.charCodeAt(0) !== 127,
        ),
      message: "Invalid policy change rationale.",
    },
  },
}, {
  timestamps: true,
  strict: "throw",
});

revisionSchema.pre("validate", function () {
  const parsed =
    sellerVerificationPolicySchema.safeParse({
      policyId: this.policyId?.toString(),
      policyRevision: this.policyRevision,
      marketId: this.marketId,
      sellerType: this.sellerType,
      requirements: this.requirements?.map(
        requirement => ({
          requirementId: requirement.requirementId,
          requiresExpiry: requirement.requiresExpiry,
          maxAgeDays: requirement.maxAgeDays,
        }),
      ),
    });

  if (!parsed.success) {
    this.invalidate(
      "requirements",
      "Invalid verification policy revision.",
    );
  }
});

revisionSchema.index(
  { policyId: 1, policyRevision: 1 },
  { unique: true },
);

revisionSchema.index({
  marketId: 1,
  sellerType: 1,
  policyRevision: -1,
});

protectAppendOnly(revisionSchema);

/**
 * Internal policy identity only.
 *
 * Identity existence does not establish an active market,
 * approved policy or permission to publish.
 */
export const SellerVerificationPolicyIdentity =
  models.SellerVerificationPolicyIdentity ??
  model(
    "SellerVerificationPolicyIdentity",
    identitySchema,
  );

/**
 * Immutable candidate policy revision.
 *
 * No revision is automatically published or activated.
 * Future transactional services must validate identity
 * linkage, actor authorization and consecutive revisions.
 */
export const SellerVerificationPolicyRevision =
  models.SellerVerificationPolicyRevision ??
  model(
    "SellerVerificationPolicyRevision",
    revisionSchema,
  );


const publicationSchema = new Schema({
  policyId: {
    type: Schema.Types.ObjectId,
    ref: "SellerVerificationPolicyIdentity",
    required: true,
    immutable: true,
  },

  policyRevision: {
    type: Number,
    required: true,
    min: 1,
    max: Number.MAX_SAFE_INTEGER,
    validate: Number.isSafeInteger,
    immutable: true,
  },

  revisionId: {
    type: Schema.Types.ObjectId,
    ref: "SellerVerificationPolicyRevision",
    required: true,
    immutable: true,
  },

  publicationSequence: {
    type: Number,
    required: true,
    min: 1,
    max: Number.MAX_SAFE_INTEGER,
    validate: Number.isSafeInteger,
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
    enum: sellerTypes,
    required: true,
    immutable: true,
  },

  action: {
    type: String,
    enum: ["publish", "withdraw"],
    required: true,
    immutable: true,
  },

  actorUserId: {
    type: Schema.Types.ObjectId,
    ref: "UserAccount",
    required: true,
    immutable: true,
  },

  approvalRecordId: {
    type: Schema.Types.ObjectId,
    default: null,
    immutable: true,
  },

  recordedAt: {
    type: Date,
    required: true,
    immutable: true,
  },
}, {
  timestamps: true,
  strict: "throw",
});

publicationSchema.pre("validate", function () {
  const recordedAt = this.recordedAt;

  const parsed =
    sellerVerificationPublicationSchema.safeParse({
      policyId: this.policyId?.toString(),
      policyRevision: this.policyRevision,
      revisionId: this.revisionId?.toString(),
      publicationSequence: this.publicationSequence,
      marketId: this.marketId,
      sellerType: this.sellerType,
      action: this.action,
      actorUserId: this.actorUserId?.toString(),
      approvalRecordId:
        this.approvalRecordId?.toString() ?? null,
      recordedAt:
        recordedAt instanceof Date &&
        Number.isFinite(recordedAt.getTime())
          ? recordedAt.toISOString()
          : null,
    });

  if (!parsed.success) {
    this.invalidate(
      "action",
      "Invalid verification publication record.",
    );
  }
});

publicationSchema.index(
  { policyId: 1, publicationSequence: 1 },
  { unique: true },
);

protectAppendOnly(publicationSchema);

/**
 * Append-only publication record foundation.
 *
 * Schema validity is not authorization. No live publication
 * writer exists. A future service must verify referenced
 * revisions, approval evidence and sequence transitions.
 */
export const SellerVerificationPolicyPublication =
  models.SellerVerificationPolicyPublication ??
  model(
    "SellerVerificationPolicyPublication",
    publicationSchema,
  );


const approvalSchema = new Schema({
  policyId: {
    type: Schema.Types.ObjectId,
    ref: "SellerVerificationPolicyIdentity",
    required: true,
    immutable: true,
  },

  policyRevision: {
    type: Number,
    required: true,
    min: 1,
    max: Number.MAX_SAFE_INTEGER,
    validate: Number.isSafeInteger,
    immutable: true,
  },

  revisionId: {
    type: Schema.Types.ObjectId,
    ref: "SellerVerificationPolicyRevision",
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
    enum: sellerTypes,
    required: true,
    immutable: true,
  },

  approvedBy: {
    type: Schema.Types.ObjectId,
    ref: "UserAccount",
    required: true,
    immutable: true,
  },

  governanceDecisionId: {
    type: Schema.Types.ObjectId,
    required: true,
    immutable: true,
  },

  approvedAt: {
    type: Date,
    required: true,
    immutable: true,
  },

  expiresAt: {
    type: Date,
    required: true,
    immutable: true,
  },
}, {
  timestamps: true,
  strict: "throw",
});

function approvalTimestamp(value: unknown): string | null {
  return value instanceof Date &&
    Number.isFinite(value.getTime())
    ? value.toISOString()
    : null;
}

approvalSchema.pre("validate", function () {
  const parsed =
    sellerVerificationApprovalSchema.safeParse({
      approvalRecordId: this._id.toString(),
      policyId: this.policyId?.toString(),
      policyRevision: this.policyRevision,
      revisionId: this.revisionId?.toString(),
      marketId: this.marketId,
      sellerType: this.sellerType,
      approvedBy: this.approvedBy?.toString(),
      governanceDecisionId:
        this.governanceDecisionId?.toString(),
      approvedAt: approvalTimestamp(this.approvedAt),
      expiresAt: approvalTimestamp(this.expiresAt),
    });

  if (!parsed.success) {
    this.invalidate(
      "approvedAt",
      "Invalid verification approval evidence.",
    );
  }
});

approvalSchema.index({
  policyId: 1,
  policyRevision: 1,
  approvedAt: -1,
});

protectAppendOnly(approvalSchema);

const approvalRevocationSchema = new Schema({
  approvalRecordId: {
    type: Schema.Types.ObjectId,
    ref: "SellerVerificationPolicyApproval",
    required: true,
    immutable: true,
  },

  revokedBy: {
    type: Schema.Types.ObjectId,
    ref: "UserAccount",
    required: true,
    immutable: true,
  },

  recordedAt: {
    type: Date,
    required: true,
    immutable: true,
  },

  reasonCode: {
    type: String,
    enum: [
      "approvalWithdrawn",
      "governanceDecisionInvalidated",
      "policyRequirementsChanged",
      "securityOrIntegrityConcern",
    ],
    required: true,
    immutable: true,
  },
}, {
  timestamps: true,
  strict: "throw",
});

approvalRevocationSchema.pre("validate", function () {
  const parsed =
    sellerVerificationApprovalRevocationSchema.safeParse({
      approvalRecordId:
        this.approvalRecordId?.toString(),
      revokedBy: this.revokedBy?.toString(),
      recordedAt: approvalTimestamp(this.recordedAt),
      reasonCode: this.reasonCode,
    });

  if (!parsed.success) {
    this.invalidate(
      "reasonCode",
      "Invalid verification approval revocation.",
    );
  }
});

approvalRevocationSchema.index(
  { approvalRecordId: 1 },
  { unique: true },
);

protectAppendOnly(approvalRevocationSchema);

/**
 * Evidence record only. No legal approval or trusted
 * authorization is established by model validation.
 */
export const SellerVerificationPolicyApproval =
  models.SellerVerificationPolicyApproval ??
  model(
    "SellerVerificationPolicyApproval",
    approvalSchema,
  );

export const SellerVerificationPolicyApprovalRevocation =
  models.SellerVerificationPolicyApprovalRevocation ??
  model(
    "SellerVerificationPolicyApprovalRevocation",
    approvalRevocationSchema,
  );
