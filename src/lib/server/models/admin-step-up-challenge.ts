import "server-only";

import { model, models, Schema } from "mongoose";

const digest = /^[a-f0-9]{64}$/;
const schema = new Schema({
  stateHash: { type: String, required: true, match: digest, immutable: true },
  nonceHash: { type: String, required: true, match: digest, immutable: true },
  actorId: { type: Schema.Types.ObjectId, required: true, immutable: true },
  sessionHash: { type: String, required: true, match: digest, immutable: true },
  provider: { type: String, enum: ["google", "apple"], required: true, immutable: true },
  subject: { type: String, required: true, minlength: 1, maxlength: 255, immutable: true },
  commandDigest: { type: String, required: true, match: digest, immutable: true },
  issuedAt: { type: Date, required: true, immutable: true },
  expiresAt: { type: Date, required: true, immutable: true },
  consumedAt: { type: Date, default: null },
}, { strict: "throw", timestamps: true });
schema.index({ stateHash: 1 }, { unique: true });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AdminStepUpChallenge =
  models.AdminStepUpChallenge ?? model("AdminStepUpChallenge", schema, "admin_step_up_challenges");
