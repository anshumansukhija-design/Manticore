import { parseSellerApplicationInput } from "./seller-application-input";

export type SellerApplicationSubmissionStatus = "draft" | "needsInformation";

export type SellerApplicationSubmissionCommand = {
  /** Include this status in the atomic update filter to prevent duplicate/stale submissions. */
  expectedStatus: SellerApplicationSubmissionStatus;
  update: {
    $set: {
      businessName: string;
      sellerType: "individual" | "business";
      status: "submitted";
      submittedAt: Date;
      reviewedBy: null;
      reviewedAt: null;
      decisionNote: null;
      sellerProfileId: null;
    };
  };
};

/**
 * Build a narrowly-scoped applicant submission command.
 * Caller must load the application by trusted session owner, enforce the
 * transition policy, and atomically filter by _id + userId + expectedStatus.
 * submittedAt must come from server time. This helper performs no DB writes.
 */
export function buildSellerApplicationSubmissionCommand(input: {
  currentStatus: string;
  applicantInput: unknown;
  submittedAt: Date;
}): SellerApplicationSubmissionCommand | null {
  if (input.currentStatus !== "draft" && input.currentStatus !== "needsInformation") {
    return null;
  }
  if (!(input.submittedAt instanceof Date) || !Number.isFinite(input.submittedAt.getTime())) {
    return null;
  }

  const parsed = parseSellerApplicationInput(input.applicantInput);
  if (!parsed.success) return null;

  return {
    expectedStatus: input.currentStatus,
    update: {
      $set: {
        businessName: parsed.data.businessName,
        sellerType: parsed.data.sellerType,
        status: "submitted",
        submittedAt: new Date(input.submittedAt.getTime()),
        reviewedBy: null,
        reviewedAt: null,
        decisionNote: null,
        sellerProfileId: null,
      },
    },
  };
}
