import "server-only";

import { model, models, Schema } from "mongoose";

const objectId = { type: Schema.Types.ObjectId, required: true, immutable: true } as const;
const version = { type: Number, required: true, min: 1, validate: Number.isSafeInteger, immutable: true } as const;
const digest = { type: String, required: true, match: /^[a-f0-9]{64}$/, immutable: true } as const;
const date = { type: Date, required: true, immutable: true } as const;

const presentationSchema = new Schema({
  userId: objectId,
  applicationId: objectId,
  applicationVersion: version,
  identityRevision: version,
  subjectRevision: version,
  applicationUpdatedAt: date,
  agreementRevisionId: objectId,
  agreementVersion: version,
  publicationId: objectId,
  publicationSequence: version,
  agreementDigest: digest,
  feeTermsDigest: digest,
  presentedAt: date,
  validUntil: date,
}, { strict: "throw" });

function denyMutation() {
  throw new Error("Synthetic agreement presentations are append-only.");
}

presentationSchema.pre(["updateOne", "updateMany", "findOneAndUpdate", "replaceOne", "findOneAndReplace",
  "deleteOne", "deleteMany", "findOneAndDelete"], denyMutation);
presentationSchema.pre("deleteOne", { document: true, query: false }, denyMutation);
presentationSchema.pre("bulkWrite", denyMutation);

export const SellerTestAgreementPresentation = models.SellerTestAgreementPresentation ??
  model("SellerTestAgreementPresentation", presentationSchema);
