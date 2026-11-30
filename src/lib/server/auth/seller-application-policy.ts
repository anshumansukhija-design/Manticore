import {
  canAccessOwnedResource,
  canAccessPlatformRole,
  isActiveAccount,
  type AccountStatus,
  type TrustedAccessGrant,
} from "./authorization-policy";

export type SellerApplicationStatus =
  | "draft"
  | "submitted"
  | "underReview"
  | "needsInformation"
  | "approved"
  | "rejected"
  | "withdrawn";

export type SellerApplicationActor = "applicant" | "support" | "admin";

/**
 * Pure transition policy. Actor identity and grants must be derived from
 * trusted server-side session/database state, never from request payloads.
 */
export function canTransitionSellerApplication(input: {
  accountStatus: AccountStatus | string | null | undefined;
  actorType: SellerApplicationActor;
  actorUserId: string | null | undefined;
  applicantUserId: string | null | undefined;
  currentStatus: SellerApplicationStatus | string;
  nextStatus: SellerApplicationStatus | string;
  grants?: readonly TrustedAccessGrant[] | null;
  decisionNote?: string | null;
  sellerProfileId?: string | null;
  /** Owner ID loaded from the referenced SellerProfile in trusted storage. */
  sellerProfileOwnerUserId?: string | null;
}): boolean {
  if (!isActiveAccount(input.accountStatus)) return false;

  if (input.actorType === "applicant") {
    if (input.decisionNote || input.sellerProfileId) return false;
    if (!canAccessOwnedResource({
      accountStatus: input.accountStatus,
      userId: input.actorUserId,
      ownerId: input.applicantUserId,
    })) return false;

    return (
      ((input.currentStatus === "draft" || input.currentStatus === "needsInformation") &&
        input.nextStatus === "submitted") ||
      (input.currentStatus === "submitted" && input.nextStatus === "withdrawn")
    );
  }

  if (input.actorType !== "admin") return false;
  if (!canAccessPlatformRole({
    accountStatus: input.accountStatus,
    userId: input.actorUserId,
    requiredRole: "admin",
    grants: input.grants,
  })) return false;

  if (input.currentStatus === "submitted" && input.nextStatus === "underReview") {
    return !input.decisionNote && !input.sellerProfileId;
  }

  if (input.currentStatus !== "underReview") return false;

  if (input.nextStatus === "needsInformation" || input.nextStatus === "rejected") {
    return Boolean(input.decisionNote?.trim()) && !input.sellerProfileId;
  }

  if (input.nextStatus === "approved") {
    return Boolean(input.sellerProfileId?.trim()) &&
      canAccessOwnedResource({
        accountStatus: input.accountStatus,
        userId: input.applicantUserId,
        ownerId: input.sellerProfileOwnerUserId,
      }) &&
      !input.decisionNote?.trim();
  }

  return false;
}
