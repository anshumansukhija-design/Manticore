import "server-only";

import { model, models, Schema } from "mongoose";

const identifierPattern = /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+){1,5}$/;
const changedFieldPattern = /^[A-Za-z][A-Za-z0-9_.]{0,79}$/;
const requestIdPattern = /^[A-Za-z0-9._:-]{1,128}$/;

const auditEventSchema = new Schema(
  {
    actorType: {
      type: String,
      enum: ["user", "system"],
      required: true,
      immutable: true,
    },
    actorUserId: {
      type: Schema.Types.ObjectId,
      ref: "UserAccount",
      default: null,
      immutable: true,
    },
    action: {
      type: String,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 120,
      match: identifierPattern,
      required: true,
      immutable: true,
    },
    targetType: {
      type: String,
      trim: true,
      lowercase: true,
      minlength: 2,
      maxlength: 80,
      match: /^[a-z][a-z0-9_-]*$/,
      required: true,
      immutable: true,
    },
    targetId: {
      type: String,
      trim: true,
      maxlength: 128,
      default: null,
      immutable: true,
    },
    scopeType: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 80,
      match: /^[a-z][a-z0-9_-]*$/,
      default: null,
      immutable: true,
    },
    scopeId: {
      type: String,
      trim: true,
      maxlength: 128,
      default: null,
      immutable: true,
    },
    outcome: {
      type: String,
      enum: ["success", "denied", "failure"],
      required: true,
      immutable: true,
    },
    reason: {
      type: String,
      trim: true,
      minlength: 8,
      maxlength: 500,
      default: null,
      immutable: true,
    },
    requestId: {
      type: String,
      trim: true,
      maxlength: 128,
      match: requestIdPattern,
      default: null,
      immutable: true,
    },
    changedFields: {
      type: [String],
      default: [],
      immutable: true,
      validate: {
        validator: (fields: string[]) =>
          fields.length <= 40 &&
          fields.every((field) => changedFieldPattern.test(field)) &&
          new Set(fields).size === fields.length,
        message: "Changed fields must be unique safe field names (maximum 40).",
      },
    },
  },
  {
    timestamps: true,
    strict: "throw",
  },
);

auditEventSchema.pre("validate", function () {
  if (this.actorType === "user" && !this.actorUserId) {
    this.invalidate("actorUserId", "User audit events require an actor account.");
  }
  if (this.actorType === "system" && this.actorUserId) {
    this.invalidate("actorUserId", "System audit events cannot claim a user actor.");
  }
  if (Boolean(this.scopeType) !== Boolean(this.scopeId)) {
    this.invalidate("scopeId", "Scope type and scope ID must be provided together.");
  }
});


const appendOnlyError = "Audit events are append-only and cannot be modified or deleted.";

auditEventSchema.pre("save", function () {
  if (!this.isNew) {
    throw new Error(appendOnlyError);
  }
});

auditEventSchema.pre(
  [
    "updateOne",
    "updateMany",
    "findOneAndUpdate",
    "replaceOne",
    "findOneAndReplace",
    "deleteOne",
    "deleteMany",
    "findOneAndDelete",
  ],
  function () {
    throw new Error(appendOnlyError);
  },
);

auditEventSchema.pre("deleteOne", { document: true, query: false }, function () {
  throw new Error(appendOnlyError);
});

auditEventSchema.pre("bulkWrite", function () {
  throw new Error(appendOnlyError);
});

auditEventSchema.index({ actorUserId: 1, createdAt: -1 });
auditEventSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });
auditEventSchema.index({ action: 1, createdAt: -1 });
auditEventSchema.index({ requestId: 1 }, { sparse: true });

export const AuditEvent =
  models.AuditEvent ?? model("AuditEvent", auditEventSchema, "audit_events");
