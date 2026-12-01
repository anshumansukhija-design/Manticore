import "server-only";

import {
  model,
  models,
  Schema,
} from "mongoose";

import {
  sellerAgreementRevisionSchema,
  sellerAgreementAcceptanceSchema,
  sellerAgreementPublicationSchema,
} from "../auth/seller-agreement-policy";

function reference(ref?: string) {
  return {
    type: Schema.Types.ObjectId,
    required: true,
    immutable: true,
    ...(ref ? { ref } : {}),
  };
}

function revision() {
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

function digest() {
  return {
    type: String,
    required: true,
    match: /^[a-f0-9]{64}$/,
    immutable: true,
  };
}

function iso(value: unknown) {
  return value instanceof Date &&
    Number.isFinite(value.getTime())
    ? value.toISOString()
    : null;
}

function binding() {
  return {
    agreementVersion: revision(),

    marketId: {
      type: String,
      required: true,
      maxlength: 80,
      match: /^[a-z0-9]+(?:[-_.][a-z0-9]+)*$/,
      immutable: true,
    },

    sellerType: {
      type: String,
      enum: ["individual", "business"],
      required: true,
      immutable: true,
    },

    language: {
      type: String,
      required: true,
      minlength: 2,
      maxlength: 35,
      match: /^[a-z]{2,8}(?:-[a-zA-Z0-9]{1,8})*$/,
      immutable: true,
    },

    agreementDigest: digest(),
    feeTermsDigest: digest(),
    effectiveFrom: requiredDate(),
  };
}

const revisionSchema = new Schema({
  ...binding(),
  agreementContentId: reference(),
  feeTermsContentId: reference(),
  authorUserId: reference("UserAccount"),
  recordedAt: requiredDate(),
}, {
  timestamps: true,
  strict: "throw",
});

revisionSchema.pre("validate", function () {
  const parsed =
    sellerAgreementRevisionSchema.safeParse({
      agreementRevisionId: this._id.toString(),
      agreementVersion: this.agreementVersion,
      marketId: this.marketId,
      sellerType: this.sellerType,
      language: this.language,
      agreementDigest: this.agreementDigest,
      feeTermsDigest: this.feeTermsDigest,

      agreementContentId:
        this.agreementContentId?.toString(),

      feeTermsContentId:
        this.feeTermsContentId?.toString(),

      authorUserId:
        this.authorUserId?.toString(),

      effectiveFrom: iso(this.effectiveFrom),
      recordedAt: iso(this.recordedAt),
    });

  if (!parsed.success) {
    this.invalidate(
      "agreementVersion",
      "Invalid seller agreement revision.",
    );
  }
});

revisionSchema.index({
  marketId: 1,
  sellerType: 1,
  agreementVersion: 1,
}, { unique: true });

const acceptanceSchema = new Schema({
  ...binding(),

  agreementRevisionId:
    reference("SellerAgreementRevision"),

  applicationId: reference("SellerApplication"),
  applicationVersion: revision(),
  subjectRevision: revision(),
  identityRevision: revision(),
  userId: reference("UserAccount"),
  signerUserId: reference("UserAccount"),

  signerAuthorityRecordId: reference(),
  presentationRecordId: reference(),

  noticeRecordId: {
    type: Schema.Types.ObjectId,
    default: null,
    immutable: true,
  },

  presentedAt: requiredDate(),
  acceptedAt: requiredDate(),
}, {
  timestamps: true,
  strict: "throw",
});

acceptanceSchema.pre("validate", function () {
  const parsed =
    sellerAgreementAcceptanceSchema.safeParse({
      acceptanceId: this._id.toString(),

      agreementRevisionId:
        this.agreementRevisionId?.toString(),

      agreementVersion: this.agreementVersion,
      marketId: this.marketId,
      sellerType: this.sellerType,
      language: this.language,
      agreementDigest: this.agreementDigest,
      feeTermsDigest: this.feeTermsDigest,
      effectiveFrom: iso(this.effectiveFrom),

      applicationId:
        this.applicationId?.toString(),

      applicationVersion: this.applicationVersion,
      subjectRevision: this.subjectRevision,
      identityRevision: this.identityRevision,

      userId: this.userId?.toString(),

      signerUserId:
        this.signerUserId?.toString(),

      signerAuthorityRecordId:
        this.signerAuthorityRecordId?.toString(),

      presentationRecordId:
        this.presentationRecordId?.toString(),

      noticeRecordId:
        this.noticeRecordId?.toString() ?? null,

      presentedAt: iso(this.presentedAt),
      acceptedAt: iso(this.acceptedAt),
    });

  if (!parsed.success) {
    this.invalidate(
      "agreementRevisionId",
      "Invalid seller agreement acceptance.",
    );
  }
});

acceptanceSchema.index({
  applicationId: 1,
  applicationVersion: 1,
  subjectRevision: 1,
  agreementRevisionId: 1,
}, { unique: true });

acceptanceSchema.index({
  userId: 1,
  acceptedAt: -1,
});

acceptanceSchema.index({
  presentationRecordId: 1,
}, { unique: true });

function protectAppendOnly(schema: Schema) {
  const error =
    "Seller agreement records are append-only.";

  schema.pre("save", function () {
    if (!this.isNew) {
      throw new Error(error);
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
    throw new Error(error);
  });

  schema.pre(
    "deleteOne",
    { document: true, query: false },
    function () {
      throw new Error(error);
    },
  );

  schema.pre("bulkWrite", function () {
    throw new Error(error);
  });
}

protectAppendOnly(revisionSchema);
protectAppendOnly(acceptanceSchema);

/**
 * Candidate revision only. Existence is not publication
 * or approval of any commercial/legal terms.
 */
export const SellerAgreementRevision =
  models.SellerAgreementRevision ??
  model("SellerAgreementRevision", revisionSchema);

/**
 * Structural acceptance history only.
 * A trusted writer and authority validation are required.
 */
export const SellerAgreementAcceptance =
  models.SellerAgreementAcceptance ??
  model("SellerAgreementAcceptance", acceptanceSchema);


const publicationSchema = new Schema({
  marketId: {
    type: String,
    required: true,
    maxlength: 80,
    match: /^[a-z0-9]+(?:[-_.][a-z0-9]+)*$/,
    immutable: true,
  },

  sellerType: {
    type: String,
    enum: ["individual", "business"],
    required: true,
    immutable: true,
  },

  agreementRevisionId:
    reference("SellerAgreementRevision"),

  agreementVersion: revision(),
  publicationSequence: revision(),

  action: {
    type: String,
    enum: ["publish", "withdraw"],
    required: true,
    immutable: true,
  },

  actorUserId: reference("UserAccount"),
  governanceDecisionId: reference(),
  recordedAt: requiredDate(),
}, {
  timestamps: true,
  strict: "throw",
});

publicationSchema.pre("validate", function () {
  const parsed =
    sellerAgreementPublicationSchema.safeParse({
      publicationId: this._id.toString(),
      marketId: this.marketId,
      sellerType: this.sellerType,

      agreementRevisionId:
        this.agreementRevisionId?.toString(),

      agreementVersion:
        this.agreementVersion,

      publicationSequence:
        this.publicationSequence,

      action: this.action,

      actorUserId:
        this.actorUserId?.toString(),

      governanceDecisionId:
        this.governanceDecisionId?.toString(),

      recordedAt: iso(this.recordedAt),
    });

  if (!parsed.success) {
    this.invalidate(
      "publicationSequence",
      "Invalid agreement publication.",
    );
  }
});

publicationSchema.index({
  marketId: 1,
  sellerType: 1,
  publicationSequence: 1,
}, { unique: true });

protectAppendOnly(publicationSchema);

/**
 * Append-only publication history.
 * Existence does not itself prove legal authorization.
 */
export const SellerAgreementPublication =
  models.SellerAgreementPublication ??
  model(
    "SellerAgreementPublication",
    publicationSchema,
  );
