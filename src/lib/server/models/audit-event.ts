import "server-only";

import { model, models, Schema } from "mongoose";

import { AUTH_METHOD_IDS } from "./auth-method-settings";
import { SELLER_APPLICATION_FEEDBACK_CODES } from "./seller-application";

const methodVersionSchema = new Schema({
  methodId: { type: String, enum: AUTH_METHOD_IDS, required: true },
  enabled: { type: Boolean, required: true },
  position: { type: Number, min: 0, max: 100, required: true, validate: Number.isInteger },
}, { _id: false, strict: "throw" });

const settingsVersionSchema = new Schema({
  revision: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
  methods: { type: [methodVersionSchema], required: true, validate: {
    validator: (methods: Array<{ methodId: string; position: number }>) =>
      methods.length === AUTH_METHOD_IDS.length &&
      AUTH_METHOD_IDS.every((id) => methods.some((method) => method.methodId === id)) &&
      new Set(methods.map((method) => method.position)).size === AUTH_METHOD_IDS.length,
    message: "Version must contain the complete ordered authentication catalogue.",
  } },
}, { _id: false, strict: "throw" });

const settingsTransitionSchema = new Schema({
  before: { type: settingsVersionSchema, required: true },
  after: { type: settingsVersionSchema, required: true },
}, { _id: false, strict: "throw" });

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
    restoredFromRevision: {
      type: Number, min: 1, validate: Number.isSafeInteger, immutable: true, default: undefined,
    },
    authSettingsTransition: {
      type: settingsTransitionSchema,
      default: undefined,
      immutable: true,
    },
    sellerFeedbackCodes: {
      type: [String],
      enum: SELLER_APPLICATION_FEEDBACK_CODES,
      default: undefined,
      immutable: true,
      validate: {
        validator: (codes: string[]) =>
          Array.isArray(codes) &&
          codes.length > 0 &&
          codes.length <= SELLER_APPLICATION_FEEDBACK_CODES.length &&
          new Set(codes).size === codes.length &&
          codes.every(code =>
            SELLER_APPLICATION_FEEDBACK_CODES.some(
              allowed => allowed === code,
            ),
          ),
        message: "Invalid seller feedback history.",
      },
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
  if (this.sellerFeedbackCodes !== undefined &&
      (this.action !== "seller.application.information_requested" ||
       this.targetType !== "seller_application" ||
       this.actorType !== "user" ||
       this.outcome !== "success" ||
       !this.reason ||
       typeof this.targetId !== "string" ||
       !/^[a-f0-9]{24}$/.test(this.targetId))) {
    this.invalidate(
      "sellerFeedbackCodes",
      "Feedback history requires an attributed information request.",
    );
  }

  const transition = this.authSettingsTransition;
  const userSettingsUpdate = this.action === "auth.methods.updated" && this.actorType === "user";
  const bootstrapSettingsUpdate = this.action === "auth.methods.bootstrapped" &&
    this.actorType === "system" && this.scopeType === "bootstrap_owner" &&
    typeof this.scopeId === "string" && /^[a-f0-9]{24}$/.test(this.scopeId);
  if (transition && (this.outcome !== "success" || (!userSettingsUpdate && !bootstrapSettingsUpdate) ||
      this.targetType !== "auth_method_settings" || this.targetId !== "primary" ||
      !transition.before || !transition.after || transition.after.revision !== transition.before.revision + 1 || !this.reason)) {
    this.invalidate("authSettingsTransition", "Settings history requires an attributed successful consecutive revision change.");
  }
  if (this.restoredFromRevision !== undefined && this.restoredFromRevision !== null &&
      (!userSettingsUpdate || this.outcome !== "success" || !transition?.before ||
       this.restoredFromRevision >= transition.before.revision)) {
    this.invalidate("restoredFromRevision", "A rollback must restore an older recorded settings revision.");
  }
  if (this.action === "auth.methods.bootstrapped" && (!transition || !bootstrapSettingsUpdate)) {
    this.invalidate("authSettingsTransition", "Bootstrap settings history requires a system-attributed version and owner scope.");
  }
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
auditEventSchema.index({ "authSettingsTransition.after.revision": 1 }, {
  unique: true, partialFilterExpression: { "authSettingsTransition.after.revision": { $type: "number" } },
});

export const AuditEvent =
  models.AuditEvent ?? model("AuditEvent", auditEventSchema, "audit_events");
