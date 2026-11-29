import "server-only";

import { model, models, Schema } from "mongoose";

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 180,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      maxlength: 180,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "approved", "suspended"],
      default: "draft",
      required: true,
    },
  },
  {
    timestamps: true,
    strict: "throw",
  },
);

productSchema.index({ slug: 1 }, { unique: true });
productSchema.index({ categoryId: 1, status: 1 });
productSchema.index({ status: 1, createdAt: -1 });

const listingSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    sellerId: {
      type: Schema.Types.ObjectId,
      ref: "SellerProfile",
      required: true,
    },
    shopId: {
      type: Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
    },
    sellerSku: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      match: /^[A-Z0-9][A-Z0-9._-]*$/,
      maxlength: 80,
    },
    priceMinor: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "priceMinor must be a non-negative safe integer",
      },
    },
    currency: {
      type: String,
      required: true,
      uppercase: true,
      match: /^[A-Z]{3}$/,
    },
    condition: {
      type: String,
      enum: ["new", "refurbished", "used"],
      default: "new",
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "pendingReview", "active", "suspended"],
      default: "draft",
      required: true,
    },
  },
  {
    timestamps: true,
    strict: "throw",
  },
);

listingSchema.index({ shopId: 1, sellerSku: 1 }, { unique: true });
listingSchema.index({ productId: 1, status: 1 });
listingSchema.index({ sellerId: 1, status: 1 });
listingSchema.index({ shopId: 1, status: 1 });

export const Product = models.Product ?? model("Product", productSchema);
export const Listing = models.Listing ?? model("Listing", listingSchema);
