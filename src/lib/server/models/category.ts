import "server-only";

import { model, models, Schema, Types } from "mongoose";

const categorySchema = new Schema(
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
    parentId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      validate: {
        validator(this: { _id: Types.ObjectId }, parentId: Types.ObjectId | null | undefined) {
          return parentId == null || !parentId.equals(this._id);
        },
        message: "A category cannot be its own parent",
      },
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    sortOrder: {
      type: Number,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "sortOrder must be an integer",
      },
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    strict: "throw",
  },
);

categorySchema.index({ slug: 1 }, { unique: true });
categorySchema.index({ parentId: 1, sortOrder: 1, name: 1 });
categorySchema.index({ isActive: 1, parentId: 1, sortOrder: 1 });

export const Category = models.Category ?? model("Category", categorySchema);
