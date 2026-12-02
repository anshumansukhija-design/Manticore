import "server-only";

import { SellerProfile } from "../models/seller-shop";
import { readSellerApprovalFence } from "./seller-approval-fence";
import { readTestAgreementStatus } from "./seller-test-agreement-workspace";
import { syntheticMarket } from "./seller-test-verification-fixture";
import {
  readTestVerificationWorkspace, withAuthorizedSellerTestApplication, type WorkspaceRole,
} from "./seller-test-verification-workspace";

const releaseBlockers = [
  "approval_step_up_unavailable",
  "signer_authority_unavailable",
  "notice_authority_unavailable",
  "protected_storage_unavailable",
  "governance_unavailable",
  "revocation_ordering_incomplete",
] as const;

type Blocker = (typeof releaseBlockers)[number] |
  "applicant_inactive" | "application_not_under_review" | "verification_subject_missing" | "verification_subject_stale" |
  "verification_policy_unavailable" | "verification_evidence_incomplete" |
  "agreement_unavailable" | "agreement_withdrawn" | "agreement_outdated" | "agreement_unaccepted" |
  "acceptance_invalid" | "independent_admin_required" | "profile_already_exists";

const agreementBlocker = {
  current: null,
  unavailable: "agreement_unavailable",
  withdrawn: "agreement_withdrawn",
  outdated: "agreement_outdated",
  unaccepted: "agreement_unaccepted",
  invalid: "acceptance_invalid",
} as const;

/**
 * Point-in-time readiness inside the authorized isolated test workspace.
 * This projection is never an authorization token. The approval write stays
 * unavailable while any authority writer or required evidence is missing.
 */
export async function readSellerApprovalWorkspace(
  applicationId: string,
  role: WorkspaceRole,
  dependencies: { resolveUserId?: () => Promise<unknown> } = {},
) {
  try {
    return await withAuthorizedSellerTestApplication(applicationId, role, dependencies,
      async ({ application, current, subjectExists, userId }, session, repository) => {
        const applicantActive = await repository.findAccountStatus(application.userId, session) === "active";
        const independentAdmin = role === "admin" && userId !== application.userId;
        const resolveUserId = async () => userId;
        const verification = applicantActive && (role === "applicant" || independentAdmin)
          ? await readTestVerificationWorkspace(applicationId, role, { resolveUserId, session }) : null;
        const agreement = await readTestAgreementStatus(applicationId, role, resolveUserId, session);
        const duplicate = await SellerProfile.exists({ ownerUserId: application.userId }).session(session) !== null;
        const fenceRevision = await readSellerApprovalFence({ marketId: syntheticMarket, sellerType: application.sellerType }, session);

        const underReview = application.status === "underReview";
        const subject = current ? "current" : subjectExists ? "stale" : "missing";
        const policy = verification?.policyAvailable === true;
        const evidenceComplete = verification?.evidenceRequirementsMet === true;
        const agreementState = agreement?.state ?? "unavailable";
        const blockers: Blocker[] = [...releaseBlockers];

        if (!applicantActive) blockers.push("applicant_inactive");
        if (!underReview) blockers.push("application_not_under_review");
        if (subject === "stale") blockers.push("verification_subject_stale");
        if (subject === "missing") blockers.push("verification_subject_missing");
        if (!policy) blockers.push("verification_policy_unavailable");
        if (!evidenceComplete) blockers.push("verification_evidence_incomplete");

        const agreementRequirement = agreementBlocker[agreementState];
        if (agreementRequirement) blockers.push(agreementRequirement);
        if (!independentAdmin) blockers.push("independent_admin_required");
        if (duplicate) blockers.push("profile_already_exists");

        const readiness = {
          updatedAt: application.updatedAt,
          applicantActive, underReview, subject, policy, evidenceComplete, agreement: agreementState,
          evidence: verification?.requirements.map(({ requirementId, status }) => ({ requirementId, status })) ?? [],
          independentAdmin,
          publicationFencePresent: fenceRevision !== null,
          approvalEnabled: false as const,
          blockers,
        } as const;
        return { readiness, verification, agreement };
      });
  } catch {
    return null;
  }
}


export async function readSellerApprovalReadiness(
  applicationId: string, role: WorkspaceRole, dependencies: { resolveUserId?: () => Promise<unknown> } = {},
) {
  return (await readSellerApprovalWorkspace(applicationId, role, dependencies))?.readiness ?? null;
}
