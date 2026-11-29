import "server-only";

import { model, models, Schema, Types } from "mongoose";

const categoryAttributeSchema = new Schema(
  {
    key: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      maxlength: 80,
    },
    label: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
    },
    type: {
      type: String,
      enum: ["text", "number", "boolean", "enum"],
      required: true,
    },
    required: {
      type: Boolean,
      default: false,
    },
    searchable: {
      type: Boolean,
      default: false,
    },
    filterable: {
      type: Boolean,
      default: false,
    },
    unit: {
      type: String,
      trim: true,
      maxlength: 32,
      default: undefined,
    },
    allowedValues: {
      type: [{ type: String, trim: true, minlength: 1, maxlength: 120 }],
      default: [],
    },
  },
  {
    _id: false,
    strict: "throw",
  },
);

const categoryAttributeSetSchema = new Schema(
  {
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    version: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "version must be a positive integer",
      },
    },
    attributes: {
      type: [categoryAttributeSchema],
      required: true,
      validate: {
        validator: (
          attributes: Array<{
            key: string;
            type: string;
            unit?: string;
            allowedValues: string[];
          }>,
        ) =>
          Array.isArray(attributes) &&
          attributes.length > 0 &&
          new Set(attributes.map((attribute) => attribute.key)).size === attributes.length &&
          attributes.every((attribute) => {
            const values = attribute.allowedValues ?? [];
            const uniqueValues = new Set(values.map((value) => value.toLowerCase()));
            const valuesMatchType =
              attribute.type === "enum"
                ? values.length > 0 && uniqueValues.size === values.length
                : values.length === 0;
            const unitMatchesType = attribute.unit == null || attribute.type === "number";
            return valuesMatchType && unitMatchesType;
          }),
        message:
          "attributes must have unique keys, enum values only for enum types, and units only for numbers",
      },
    },
    status: {
      type: String,
      enum: ["draft", "pendingReview", "approved", "archived"],
      default: "draft",
      required: true,
    },
  },
  {
    timestamps: true,
    strict: "throw",
  },
);

categoryAttributeSetSchema.index({ categoryId: 1, version: 1 }, { unique: true });
categoryAttributeSetSchema.index({ categoryId: 1, status: 1, version: -1 });

export const CategoryAttributeSet =
  models.CategoryAttributeSet ?? model("CategoryAttributeSet", categoryAttributeSetSchema);
