import {
  canTransitionSellerApplication,
  type SellerApplicationStatus,
} from "./seller-application-policy";
import type { AccountStatus, TrustedAccessGrant } from "./authorization-policy";

export type SellerApplicationReviewDecision = "needsInformation" | "rejected" | "approved";

export type SellerApplicationReviewCommand = {
  /** Include this in the atomic update filter to reject stale decisions. */
  expectedStatus: "underReview";
  update: {
    $set: {
      status: SellerApplicationReviewDecision;
      reviewedBy: string;
      reviewedAt: Date;
      decisionNote: string | null;
      sellerProfileId: string | null;
    };
  };
};

function isObjectId(value: unknown): value is string {
  return typeof value === "string" && /^[a-f\\d]{24}$/i.test(value.trim());
}

/**
 * Build a review update only when the existing transition policy allows it.
 * All identity, grants, application and profile ownership inputs must come
 * from trusted server-side session/database lookups. This helper does no I/O.
 */
export function buildSellerApplicationReviewCommand(input: {
  accountStatus: AccountStatus | string | null | undefined;
  reviewerUserId: string;
  applicantUserId: string;
  grants: readonly TrustedAccessGrant[] | null | undefined;
  currentStatus: SellerApplicationStatus | string;
  decision: SellerApplicationReviewDecision;
  decisionNote?: string | null;
  sellerProfileId?: string | null;
  /** Owner ID loaded from the referenced SellerProfile in trusted storage. */
  sellerProfileOwnerUserId?: string | null;
  reviewedAt: Date;
}): SellerApplicationReviewCommand | null {
  if (!isObjectId(input.reviewerUserId) || !isObjectId(input.applicantUserId)) return null;
  if (input.currentStatus !== "underReview") return null;
  if (!(input.reviewedAt instanceof Date) || !Number.isFinite(input.reviewedAt.getTime())) return null;

  const note = typeof input.decisionNote === "string" ? input.decisionNote.trim() : "";
  if (note.length > 1000) return null;
  if ((input.decision === "needsInformation" || input.decision === "rejected") && !note) return null;
  if (input.decision === "approved" && note) return null;

  const profileId = input.sellerProfileId?.trim() || null;
  if (input.decision === "approved" && !isObjectId(profileId)) return null;
  if (input.decision !== "approved" && profileId) return null;

  if (!canTransitionSellerApplication({
    accountStatus: input.accountStatus,
    actorType: "admin",
    actorUserId: input.reviewerUserId,
    applicantUserId: input.applicantUserId,
    currentStatus: input.currentStatus,
    nextStatus: input.decision,
    grants: input.grants,
    decisionNote: note || null,
    sellerProfileId: profileId,
    sellerProfileOwnerUserId: input.sellerProfileOwnerUserId,
  })) return null;

  return {
    expectedStatus: "underReview",
    update: {
      $set: {
        status: input.decision,
        reviewedBy: input.reviewerUserId.trim(),
        reviewedAt: new Date(input.reviewedAt.getTime()),
        decisionNote: note || null,
        sellerProfileId: profileId,
      },
    },
  };
}
