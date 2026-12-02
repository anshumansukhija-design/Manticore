import "server-only";

import { model, models, Schema } from "mongoose";

const hash = /^[a-f0-9]{64}$/;
const schema = new Schema({
  _id: { type: String, match: hash, required: true },
  userId: { type: Schema.Types.ObjectId, ref: "UserAccount", required: true, immutable: true },
  epoch: { type: Number, min: 0, validate: Number.isSafeInteger, required: true, immutable: true },
  issuedAt: { type: Date, required: true, immutable: true },
  expiresAt: { type: Date, required: true, immutable: true },
  revokedAt: { type: Date, default: null },
  revokedBy: { type: Schema.Types.ObjectId, ref: "UserAccount", default: null },
}, { strict: "throw" });

schema.pre("validate", function () {
  if (this.expiresAt <= this.issuedAt) this.invalidate("expiresAt", "Session expiry must follow issuance.");
  if (Boolean(this.revokedAt) !== Boolean(this.revokedBy) || (this.revokedAt && this.revokedAt < this.issuedAt)) {
    this.invalidate("revokedAt", "Session revocation requires valid chronology and an actor.");
  }
});
schema.index({ userId: 1, expiresAt: 1 });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AccountSession = models.AccountSession ?? model("AccountSession", schema, "account_sessions");
