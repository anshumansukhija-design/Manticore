import "server-only";

import { model, models, Schema } from "mongoose";

const schema = new Schema({
  key: { type: String, required: true, match: /^[a-f0-9]{64}$/, immutable: true },
  count: { type: Number, required: true, min: 1 },
  expiresAt: { type: Date, required: true, immutable: true },
}, { strict: "throw" });

schema.index({ key: 1 }, { unique: true });
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AdminStepUpRateLimit =
  models.AdminStepUpRateLimit ?? model("AdminStepUpRateLimit", schema, "admin_step_up_rate_limits");
