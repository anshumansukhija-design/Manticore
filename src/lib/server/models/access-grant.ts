import "server-only";

import { model, models, Schema } from "mongoose";

const accessGrantSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "UserAccount",
      required: true,
    },
    role: {
      type: String,
      enum: ["seller", "support", "admin"],
      required: true,
    },
    // Seller grants are scoped to a shop. Support/admin grants are platform-wide.
    scopeId: {
      type: Schema.Types.ObjectId,
      default: null,
    },
    authorizationWriteToken: { type: String, select: false },
    status: {
      type: String,
      enum: ["active", "revoked"],
      default: "active",
      required: true,
    },
    grantOrigin: {
      type: String,
      enum: ["user", "first-admin-bootstrap"],
      default: "user",
      required: true,
      immutable: true,
    },
    grantedBy: {
      type: Schema.Types.ObjectId,
      ref: "UserAccount",
      default: null,
      immutable: true,
    },
    grantedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    revokedBy: {
      type: Schema.Types.ObjectId,
      ref: "UserAccount",
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    strict: "throw",
  },
);

accessGrantSchema.pre("validate", function () {
  if (this.grantOrigin !== "first-admin-bootstrap" && !this.grantedBy) {
    this.invalidate("grantedBy", "Ordinary grants require a user grantor.");
  }
  if (this.grantOrigin === "first-admin-bootstrap" &&
      (this.role !== "admin" || this.scopeId || this.grantedBy)) {
    this.invalidate("grantOrigin", "System bootstrap grants must be unscoped administrator grants without a user grantor.");
  }
  if (this.role === "seller" && !this.scopeId) {
    this.invalidate("scopeId", "Seller grants require a shop scope.");
  }
  if (this.role !== "seller" && this.scopeId) {
    this.invalidate("scopeId", "Platform support/admin grants cannot have a shop scope.");
  }
  if (this.status === "active" && (this.revokedBy || this.revokedAt)) {
    this.invalidate("status", "Active grants cannot have revocation metadata.");
  }
  if (this.status === "revoked" && (!this.revokedBy || !this.revokedAt)) {
    this.invalidate("status", "Revoked grants require revocation actor and timestamp.");
  }
});

// Keep only one active grant for the same user, role and scope.
// Revoked history is retained and does not prevent a later re-grant.
accessGrantSchema.index(
  { userId: 1, role: 1, scopeId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "active" },
  },
);
accessGrantSchema.index({ role: 1, status: 1, grantedAt: -1 });
accessGrantSchema.index({ userId: 1, status: 1 });

export const AccessGrant =
  models.AccessGrant ?? model("AccessGrant", accessGrantSchema);
