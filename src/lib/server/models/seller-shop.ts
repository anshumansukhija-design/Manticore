import "server-only";

import { model, models, Schema } from "mongoose";

const sellerProfileSchema = new Schema(
  {
    displayName: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      maxlength: 160,
    },
    // Null preserves legacy public seller profiles until an approved account link exists.
    ownerUserId: {
      type: Schema.Types.ObjectId,
      ref: "UserAccount",
      default: null,
    },
    // Orders shop writes against changes to the same parent seller record.
    managementWriteToken: { type: String, select: false },
    status: {
      type: String,
      enum: ["draft", "pendingReview", "approved", "suspended", "closed"],
      default: "draft",
      required: true,
    },
  },
  {
    timestamps: true,
    strict: "throw",
  },
);

sellerProfileSchema.index({ slug: 1 }, { unique: true });
sellerProfileSchema.index(
  { ownerUserId: 1 },
  {
    unique: true,
    partialFilterExpression: { ownerUserId: { $type: "objectId" } },
  },
);
sellerProfileSchema.index({ status: 1, createdAt: -1 });

const shopSchema = new Schema(
  {
    sellerId: {
      type: Schema.Types.ObjectId,
      ref: "SellerProfile",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      maxlength: 160,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    // Serializes dependent listing mutations with shop lifecycle changes.
    managementWriteToken: { type: String, select: false },
    status: {
      type: String,
      enum: ["draft", "pendingReview", "active", "paused", "suspended", "closed"],
      default: "draft",
      required: true,
    },
  },
  {
    timestamps: true,
    strict: "throw",
  },
);

shopSchema.index({ slug: 1 }, { unique: true });
shopSchema.index({ sellerId: 1, status: 1, createdAt: -1 });

export const SellerProfile =
  models.SellerProfile ?? model("SellerProfile", sellerProfileSchema);
export const Shop = models.Shop ?? model("Shop", shopSchema);
