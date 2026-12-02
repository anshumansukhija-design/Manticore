import "server-only";

import { model, models, Schema } from "mongoose";

const userAccountSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
      minlength: 1,
      maxlength: 160,
      default: null,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    emailVerified: {
      type: Date,
      default: null,
    },
    image: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: null,
    },
    sessionEpoch: { type: Number, default: 0, min: 0, validate: Number.isSafeInteger },
    authorityRevision: { type: Number, default: 0, min: 0, validate: Number.isSafeInteger },
    status: {
      type: String,
      enum: ["active", "suspended", "closed"],
      default: "active",
      required: true,
    },
  },
  {
    timestamps: true,
    strict: "throw",
  },
);

// Auth.js MongoDB adapters use the conventional "users" collection.
// Privilege grants are deliberately not stored as user-editable account fields.
userAccountSchema.index({ email: 1 }, { unique: true });
userAccountSchema.index({ status: 1, createdAt: -1 });

export const UserAccount =
  models.UserAccount ?? model("UserAccount", userAccountSchema, "users");
