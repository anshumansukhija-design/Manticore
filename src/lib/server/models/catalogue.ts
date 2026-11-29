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
    brandId: {
      type: Schema.Types.ObjectId,
      ref: "Brand",
      required: false,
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

const variantAttributeSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      maxlength: 80,
    },
    value: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
    },
  },
  {
    _id: false,
    strict: "throw",
  },
);

const productVariantSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 180,
    },
    variantKey: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      maxlength: 180,
    },
    attributes: {
      type: [variantAttributeSchema],
      required: true,
      validate: {
        validator: (attributes: Array<{ key: string; value: string }>) =>
          Array.isArray(attributes) &&
          attributes.length > 0 &&
          new Set(attributes.map((attribute) => attribute.key)).size === attributes.length,
        message: "attributes must contain at least one unique attribute key",
      },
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

productVariantSchema.index({ productId: 1, variantKey: 1 }, { unique: true });
productVariantSchema.index({ productId: 1, status: 1 });

const listingSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    variantId: {
      type: Schema.Types.ObjectId,
      ref: "ProductVariant",
      required: false,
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
listingSchema.index({ variantId: 1, status: 1 });
listingSchema.index({ sellerId: 1, status: 1 });
listingSchema.index({ shopId: 1, status: 1 });

export const Product = models.Product ?? model("Product", productSchema);
export const ProductVariant =
  models.ProductVariant ?? model("ProductVariant", productVariantSchema);
export const Listing = models.Listing ?? model("Listing", listingSchema);
