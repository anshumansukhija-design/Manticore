import "server-only";

import { model, models, Schema } from "mongoose";
import { ADMIN_STEP_UP_ACTIONS } from "../auth/admin-step-up-actions";

const digestPattern = /^[a-f0-9]{64}$/;
const schema = new Schema({
  proofHash: { type: String, required: true, match: digestPattern, immutable: true },
  actorId: { type: Schema.Types.ObjectId, ref: "UserAccount", required: true, immutable: true },
  sessionHash: { type: String, required: true, match: digestPattern, immutable: true },
  action: { type: String, enum: ADMIN_STEP_UP_ACTIONS, required: true, immutable: true },
  commandDigest: { type: String, required: true, match: digestPattern, immutable: true },
  verifiedAt: { type: Date, required: true, immutable: true },
  expiresAt: { type: Date, required: true, immutable: true },
  consumedAt: { type: Date, default: null },
}, { strict: "throw", timestamps: true });

schema.index({ proofHash: 1 }, { unique: true });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AdminStepUpProof =
  models.AdminStepUpProof ?? model("AdminStepUpProof", schema, "admin_step_up_proofs");
