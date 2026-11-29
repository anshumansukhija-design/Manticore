import "server-only";

import { model, models, Schema, Types } from "mongoose";

const brandSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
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
      maxlength: 1000,
      default: "",
    },
    categoryIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "Category" }],
      default: [],
      validate: {
        validator: (categoryIds: Types.ObjectId[]) =>
          Array.isArray(categoryIds) &&
          new Set(categoryIds.map((categoryId) => categoryId.toString())).size ===
            categoryIds.length,
        message: "categoryIds must not contain duplicate references",
      },
    },
    status: {
      type: String,
      enum: ["draft", "pendingReview", "approved", "suspended", "archived"],
      default: "draft",
      required: true,
    },
  },
  {
    timestamps: true,
    strict: "throw",
  },
);

brandSchema.index({ slug: 1 }, { unique: true });
brandSchema.index({ status: 1, name: 1 });

export const Brand = models.Brand ?? model("Brand", brandSchema);
