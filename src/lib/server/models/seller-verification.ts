import "server-only";

import { model, models, Schema } from "mongoose";

const key = /^[a-z][a-z0-9_-]{1,63}$/;
const digest = /^[a-f0-9]{64}$/;
const market = /^[A-Z][A-Z0-9_-]{1,15}$/;
const objectId = Schema.Types.ObjectId;
const options = { strict: "throw", timestamps: true } as const;
const positiveInteger = { type: Number, required: true, min: 1, validate: Number.isSafeInteger };

const verificationCase = new Schema({
  applicationId: { type: objectId, required: true, immutable: true, unique: true },
  market: { type: String, required: true, immutable: true, match: market },
}, options);

const policyHead = new Schema({
  market: { type: String, required: true, immutable: true, match: market },
  sellerType: { type: String, required: true, immutable: true, enum: ["individual", "business"] },
  policyId: { type: objectId, required: true },
  verificationWriteToken: { type: String, select: false },
}, options);
policyHead.index({ market: 1, sellerType: 1 }, { unique: true });

const policyVersion = new Schema({
  market: { type: String, required: true, immutable: true, match: market },
  sellerType: { type: String, required: true, immutable: true, enum: ["individual", "business"] },
  version: { ...positiveInteger, immutable: true },
  effectiveAt: { type: Date, default: null, immutable: true },
  requirements: { type: Schema.Types.Mixed, required: true, immutable: true },
  agreements: { type: Schema.Types.Mixed, required: true, immutable: true },
}, options);
policyVersion.index({ market: 1, sellerType: 1, version: 1 }, { unique: true });

const agreementVersion = new Schema({
  key: { type: String, required: true, immutable: true, match: key },
  version: { ...positiveInteger, immutable: true },
  reacceptFrom: { ...positiveInteger, immutable: true },
  contentDigest: { type: String, required: true, immutable: true, match: digest },
  effectiveAt: { type: Date, default: null, immutable: true },
}, options);
agreementVersion.index({ key: 1, version: 1 }, { unique: true });

const evidence = new Schema({
  applicationId: { type: objectId, required: true, immutable: true },
  policyId: { type: objectId, required: true, immutable: true },
  requirementKey: { type: String, required: true, immutable: true, match: key },
  revision: positiveInteger,
  contentDigest: { type: String, required: true, match: digest, select: false },
  submittedAt: { type: Date, required: true },
  validUntil: { type: Date, default: null },
  status: { type: String, required: true, enum: ["pending", "verified", "needs_information", "rejected"] },
}, options);
evidence.index({ applicationId: 1, policyId: 1, requirementKey: 1 }, { unique: true });

const evidenceEvent = new Schema({
  evidenceId: { type: objectId, required: true, immutable: true },
  revision: { ...positiveInteger, immutable: true },
  status: { type: String, required: true, immutable: true, enum: ["pending", "verified", "needs_information", "rejected"] },
  contentDigest: { type: String, required: true, immutable: true, match: digest, select: false },
  validUntil: { type: Date, default: null, immutable: true },
  actorId: { type: objectId, required: true, immutable: true },
  occurredAt: { type: Date, required: true, immutable: true },
}, options);
evidenceEvent.index({ evidenceId: 1, revision: 1, status: 1 }, { unique: true });
evidenceEvent.index({ evidenceId: 1, contentDigest: 1 }, {
  unique: true, partialFilterExpression: { status: "pending" },
});

const acceptance = new Schema({
  applicationId: { type: objectId, required: true, immutable: true },
  policyId: { type: objectId, required: true, immutable: true },
  agreementVersionId: { type: objectId, required: true, immutable: true },
  key: { type: String, required: true, immutable: true, match: key },
  version: { ...positiveInteger, immutable: true },
  contentDigest: { type: String, required: true, immutable: true, match: digest, select: false },
  signerId: { type: objectId, required: true, immutable: true },
  acceptedAt: { type: Date, required: true, immutable: true },
}, options);
acceptance.index({ applicationId: 1, key: 1, version: -1 }, { unique: true });

for (const schema of [verificationCase, policyVersion, agreementVersion, evidenceEvent, acceptance]) {
  schema.pre(["updateOne", "updateMany", "findOneAndUpdate", "replaceOne", "findOneAndReplace",
    "deleteOne", "deleteMany", "findOneAndDelete"], function () {
    throw new Error("Historical verification records cannot be changed");
  });
  schema.pre("save", function () {
    if (!this.isNew) throw new Error("Historical verification records cannot be changed");
  });
  schema.pre("deleteOne", { document: true, query: false }, function () {
    throw new Error("Historical verification records cannot be changed");
  });
  schema.pre("bulkWrite", function () {
    throw new Error("Use validated inserts for historical verification records");
  });
}

export const SellerVerificationCase = models.SellerVerificationCase ?? model("SellerVerificationCase", verificationCase);
export const SellerVerificationPolicyHead = models.SellerVerificationPolicyHead ?? model("SellerVerificationPolicyHead", policyHead);
export const SellerVerificationPolicy = models.SellerVerificationPolicy ?? model("SellerVerificationPolicy", policyVersion);
export const SellerAgreementVersion = models.SellerAgreementVersion ?? model("SellerAgreementVersion", agreementVersion);
export const SellerEvidenceEvent = models.SellerEvidenceEvent ?? model("SellerEvidenceEvent", evidenceEvent);
export const SellerEvidence = models.SellerEvidence ?? model("SellerEvidence", evidence);
export const SellerAgreementAcceptance = models.SellerAgreementAcceptance ?? model("SellerAgreementAcceptance", acceptance);
