import "server-only";

import { model, models, Schema } from "mongoose";

const authIdentitySchema = new Schema(
  {
    provider: {
      type: String,
      enum: ["google", "apple"],
      required: true,
    },
    // OAuth provider subjects are opaque and case-sensitive. Never lowercase.
    providerAccountId: {
      type: String,
      trim: true,
      minlength: 1,
      maxlength: 255,
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "UserAccount",
      required: true,
    },
  },
  {
    timestamps: true,
    strict: "throw",
  },
);

// One provider subject can map to only one canonical account.
authIdentitySchema.index(
  { provider: 1, providerAccountId: 1 },
  { unique: true },
);
// A canonical account can link at most one identity for each provider.
authIdentitySchema.index({ userId: 1, provider: 1 }, { unique: true });

export const AuthIdentity =
  models.AuthIdentity ??
  model("AuthIdentity", authIdentitySchema, "auth_identities");
