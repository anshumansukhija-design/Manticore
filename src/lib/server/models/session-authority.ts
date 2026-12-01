import "server-only";

import { model, models, Schema } from "mongoose";

const schema = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true, immutable: true },
  bindingHash: { type: String, required: true, immutable: true, select: false, match: /^[a-f0-9]{64}$/ },
  expiresAt: { type: Date, required: true, immutable: true },
  revokedAt: { type: Date, default: null },
  writeToken: { type: String, select: false },
}, { timestamps: true, strict: "throw" });

schema.index({ bindingHash: 1 }, { unique: true });
schema.index({ userId: 1, revokedAt: 1, expiresAt: 1 });

export const SessionAuthority = models.SessionAuthority ?? model("SessionAuthority", schema);
