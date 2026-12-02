import "server-only";
import { model, models, Schema } from "mongoose";

export const SELLER_APPLICATION_FEEDBACK_CODES = [
  "businessNameCorrection",
  "sellerTypeCorrection",
] as const;

const sellerApplicationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "UserAccount", required: true },
  businessName: { type: String, required: true, trim: true, minlength: 2, maxlength: 160 },
  sellerType: { type: String, enum: ["individual", "business"], required: true },
  applicationVersion: {
    type: Number, min: 1, default: 1, required: true,
    validate: { validator: Number.isSafeInteger, message: "Application version must be a positive integer." },
  },
  identityRevision: {
    type: Number, min: 1, max: Number.MAX_SAFE_INTEGER,
    default: 1, required: true, validate: Number.isSafeInteger,
  },
  verificationSubjectRevision: {
    type: Number, min: 0, max: Number.MAX_SAFE_INTEGER,
    default: 0, required: true, validate: Number.isSafeInteger,
  },
  status: {
    type: String,
    enum: ["draft", "submitted", "underReview", "needsInformation", "approved", "rejected", "withdrawn"],
    default: "draft",
    required: true,
  },
  submittedAt: { type: Date, default: null },
  reviewedBy: { type: Schema.Types.ObjectId, ref: "UserAccount", default: null },
  reviewedAt: { type: Date, default: null },
  applicantFeedbackCodes: {
    type: [String],
    enum: SELLER_APPLICATION_FEEDBACK_CODES,
    default: [],
    validate: {
      validator: (codes: string[]) =>
        Array.isArray(codes) &&
        codes.length <= SELLER_APPLICATION_FEEDBACK_CODES.length &&
        new Set(codes).size === codes.length &&
        codes.every(code =>
          SELLER_APPLICATION_FEEDBACK_CODES.some(
            allowed => allowed === code,
          ),
        ),
      message: "Invalid applicant feedback codes.",
    },
  },
  // Internal review reason only; never expose through public seller DTOs.
  decisionNote: { type: String, trim: true, maxlength: 1000, default: null },
  sellerProfileId: { type: Schema.Types.ObjectId, ref: "SellerProfile", default: null },
}, { timestamps: true, strict: "throw" });

sellerApplicationSchema.pre("validate", function () {
  if (this.applicantFeedbackCodes?.length &&
      this.status !== "needsInformation") {
    this.invalidate(
      "applicantFeedbackCodes",
      "Feedback requires an information-request state.",
    );
  }
  const submitted = ["submitted", "underReview", "needsInformation", "approved", "rejected", "withdrawn"];
  const reviewed = ["needsInformation", "approved", "rejected"];
  if (submitted.includes(this.status) && !this.submittedAt) {
    this.invalidate("submittedAt", "Submitted applications require a submission timestamp.");
  }
  if (this.status === "draft" && this.submittedAt) {
    this.invalidate("submittedAt", "Draft applications cannot have a submission timestamp.");
  }
  if (reviewed.includes(this.status) && (!this.reviewedBy || !this.reviewedAt)) {
    this.invalidate("status", "Reviewed applications require reviewer and review timestamp.");
  }
  if (!reviewed.includes(this.status) && (this.reviewedBy || this.reviewedAt)) {
    this.invalidate("status", "This application state cannot carry review metadata.");
  }
  if ((this.status === "needsInformation" || this.status === "rejected") && !this.decisionNote) {
    this.invalidate("decisionNote", "A review reason is required for this decision.");
  }
  if (!reviewed.includes(this.status) && this.decisionNote) {
    this.invalidate("decisionNote", "Only reviewed decision states may carry an internal decision note.");
  }
  if (this.status === "approved" && !this.sellerProfileId) {
    this.invalidate("sellerProfileId", "Approved applications must reference a SellerProfile.");
  }
  if (this.status !== "approved" && this.sellerProfileId) {
    this.invalidate("sellerProfileId", "Only approved applications may reference a SellerProfile.");
  }
});
sellerApplicationSchema.index({ userId: 1, applicationVersion: 1 }, { unique: true });
sellerApplicationSchema.index({ userId: 1 }, {
  unique: true,
  partialFilterExpression: { status: { $in: ["draft", "submitted", "underReview", "needsInformation"] } },
});
sellerApplicationSchema.index({ status: 1, submittedAt: -1 });
sellerApplicationSchema.index({ userId: 1, status: 1 });

export const SellerApplication =
  models.SellerApplication ?? model("SellerApplication", sellerApplicationSchema);
