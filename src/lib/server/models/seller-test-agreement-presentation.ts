import "server-only";

import { createHash } from "node:crypto";
import { model, models, Schema, Types } from "mongoose";
import { z } from "zod";

const objectId = { type: Schema.Types.ObjectId, required: true, immutable: true } as const;
const version = { type: Number, required: true, min: 1, validate: Number.isSafeInteger, immutable: true } as const;
const digest = { type: String, required: true, match: /^[a-f0-9]{64}$/, immutable: true } as const;
const date = { type: Date, required: true, immutable: true } as const;

const recordId = z.instanceof(Types.ObjectId).transform(value => value.toHexString());
const recordDate = z.date().transform(value => value.toISOString());
const revision = z.number().int().positive();
const sha256 = z.string().regex(/^[a-f0-9]{64}$/);
const presentationBinding = {
  userId: recordId,
  applicationId: recordId,
  applicationVersion: revision,
  identityRevision: revision,
  subjectRevision: revision,
  applicationUpdatedAt: recordDate,
  agreementRevisionId: recordId,
  agreementVersion: revision,
  publicationId: recordId,
  publicationSequence: revision,
  agreementDigest: sha256,
  feeTermsDigest: sha256,
};
const recordSchema = z.object({
  _id: recordId,
  ...presentationBinding,
  presentedAt: recordDate,
  validUntil: recordDate,
});

export const TEST_PRESENTATION_VALIDITY_MS = 15 * 60_000;

export function testAgreementPresentationId(
  binding: Omit<z.output<typeof recordSchema>, "_id" | "presentedAt" | "validUntil" | "applicationUpdatedAt"> & {
    applicationUpdatedAt: string | Date;
  },
  presentedAt: string | number,
) {
  // Field order preserves previously issued presentation identifiers.
  const scope = Object.fromEntries(Object.keys(presentationBinding).map(key => [
    key, binding[key as keyof typeof binding],
  ]));
  const bucket = Math.floor(new Date(presentedAt).getTime() / TEST_PRESENTATION_VALIDITY_MS);
  return createHash("sha256")
    .update(JSON.stringify(["manticore-synthetic-market", "presentation", JSON.stringify(scope), bucket]))
    .digest("hex").slice(0, 24);
}

export function readTestAgreementPresentation(value: unknown) {
  const parsed = recordSchema.safeParse(value);
  if (!parsed.success) return null;
  const record = parsed.data;
  const issuedAt = Date.parse(record.presentedAt);
  if (record.applicationUpdatedAt > record.presentedAt ||
      Date.parse(record.validUntil) !== issuedAt + TEST_PRESENTATION_VALIDITY_MS ||
      record._id !== testAgreementPresentationId(record, issuedAt)) return null;
  return record;
}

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

presentationSchema.pre("validate", function () {
  if (!readTestAgreementPresentation(this.toObject())) this.invalidate("_id", "Invalid synthetic presentation binding or lifetime.");
});

presentationSchema.pre("save", function () {
  if (!this.isNew) denyMutation();
  if (!readTestAgreementPresentation(this.toObject())) throw new Error("Invalid synthetic presentation binding or lifetime.");
});

presentationSchema.pre(["updateOne", "updateMany", "findOneAndUpdate", "replaceOne", "findOneAndReplace",
  "deleteOne", "deleteMany", "findOneAndDelete"], denyMutation);
presentationSchema.pre("deleteOne", { document: true, query: false }, denyMutation);
presentationSchema.pre("bulkWrite", denyMutation);
presentationSchema.pre("insertMany", denyMutation);

export const SellerTestAgreementPresentation = models.SellerTestAgreementPresentation ??
  model("SellerTestAgreementPresentation", presentationSchema);
