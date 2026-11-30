import "server-only";

import { model, models, Schema } from "mongoose";

export const AUTH_METHOD_IDS = [
  "google",
  "phone-otp",
  "email-otp",
  "apple",
] as const;

export type AuthMethodId = (typeof AUTH_METHOD_IDS)[number];

const authMethodEntrySchema = new Schema(
  {
    methodId: {
      type: String,
      enum: AUTH_METHOD_IDS,
      required: true,
    },
    enabled: {
      type: Boolean,
      default: false,
      required: true,
    },
    position: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
  },
  { _id: false, strict: "throw" },
);

const authMethodSettingsSchema = new Schema(
  {
    key: {
      type: String,
      enum: ["primary"],
      default: "primary",
      required: true,
    },
    methods: {
      type: [authMethodEntrySchema],
      default: () =>
        AUTH_METHOD_IDS.map((methodId, position) => ({
          methodId,
          enabled: false,
          position,
        })),
      required: true,
      validate: {
        validator: (entries: Array<{ methodId: string }>) =>
          new Set(entries.map((entry) => entry.methodId)).size === entries.length,
        message: "Authentication method IDs must be unique.",
      },
    },
    revision: {
      type: Number,
      min: 1,
      default: 1,
      required: true,
      validate: {
        validator: Number.isInteger,
        message: "Revision must be an integer.",
      },
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "UserAccount",
      default: null,
    },
    changeReason: {
      type: String,
      trim: true,
      minlength: 8,
      maxlength: 500,
      default: null,
    },
  },
  {
    timestamps: true,
    strict: "throw",
  },
);

authMethodSettingsSchema.index({ key: 1 }, { unique: true });


export const AuthMethodSettings =
  models.AuthMethodSettings ??
  model("AuthMethodSettings", authMethodSettingsSchema, "auth_method_settings");
