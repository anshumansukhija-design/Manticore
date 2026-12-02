import "server-only";

import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import type { z } from "zod";
import type { sellerVerificationEvidenceRecordSchema } from "../models/seller-verification-evidence";
import { canAccessPlatformRole } from "../auth/authorization-policy";
import { sellerVerificationPolicySchema } from "../auth/seller-verification-policy";
import { isSellerApplicationTestEnabled } from "../auth/seller-application-test-gate";
import type { EffectivePolicyRepository } from "./seller-verification-effective-policy";
import type { EvidenceSubmissionRepository } from "./seller-verification-evidence-submission-service";

type SellerType = z.infer<typeof sellerVerificationPolicySchema>["sellerType"];
type Evidence = z.infer<typeof sellerVerificationEvidenceRecordSchema>;
type AssetScope = Pick<Evidence, "applicationId" | "applicationVersion" | "subjectRevision" |
  "policyId" | "policyRevision" | "requirementId" | "userId">;

export const syntheticMarket = "manticore-synthetic-market";
export const fixtureChoices = ["sample-a", "sample-b"] as const;
export type FixtureChoice = (typeof fixtureChoices)[number];

function fixtureId(...fields: (string | number)[]): string {
  return createHash("sha256").update(JSON.stringify(fields)).digest("hex").slice(0, 24);
}

export function verificationFixture(sellerType: SellerType) {
  const key = [syntheticMarket, sellerType];
  return {
    policy: {
      policyId: fixtureId(...key, "policy"),
      policyRevision: 1,
      marketId: syntheticMarket,
      sellerType,
      requirements: [
        { requirementId: "synthetic-identity", requiresExpiry: true, maxAgeDays: 30 },
        { requirementId: "synthetic-business", requiresExpiry: false, maxAgeDays: null },
      ],
    },
    revisionId: fixtureId(...key, "revision-1"),
    approvalId: fixtureId(...key, "approval-1"),
    governanceDecisionId: fixtureId(...key, "governance-1"),
  };
}

export function fixtureGovernance(
  repository: Pick<EffectivePolicyRepository, "findCandidate"> &
    Pick<ReturnType<typeof import("./seller-verification-publication-service").createPublicationRepository>,
      "findAccountStatus" | "listActiveGrants">,
): Parameters<EvidenceSubmissionRepository["resolvePolicy"]>[1] {
  return async ({ approval, publication }, session) => {
    if (!isSellerApplicationTestEnabled(process.env) || approval.marketId !== syntheticMarket) return false;
    const fixture = verificationFixture(approval.sellerType);
    if (
      approval.policyId !== fixture.policy.policyId || approval.policyRevision !== 1 ||
      approval.revisionId !== fixture.revisionId || approval.approvalRecordId !== fixture.approvalId ||
      approval.governanceDecisionId !== fixture.governanceDecisionId ||
      publication.marketId !== syntheticMarket || publication.policyId !== approval.policyId ||
      publication.sellerType !== approval.sellerType || publication.revisionId !== fixture.revisionId ||
      publication.policyRevision !== 1 || publication.publicationSequence !== 1 ||
      publication.action !== "publish" || publication.approvalRecordId !== fixture.approvalId
    ) return false;

    for (const userId of new Set([approval.approvedBy, publication.actorUserId])) {
      if (!canAccessPlatformRole({
        userId, requiredRole: "admin",
        accountStatus: await repository.findAccountStatus(userId, session),
        grants: await repository.listActiveGrants(userId, session),
      })) return false;
    }

    const candidate = await repository.findCandidate(fixture.revisionId, session);
    return Boolean(candidate && typeof candidate === "object" && "policy" in candidate &&
      isDeepStrictEqual(candidate.policy, fixture.policy));
  };
}

export function fixtureAsset(scope: AssetScope, choice: FixtureChoice): string {
  return fixtureId(syntheticMarket, "asset-v1", scope.userId, scope.applicationId,
    scope.applicationVersion, scope.subjectRevision, scope.policyId, scope.policyRevision,
    scope.requirementId, choice);
}

export function recognizesFixtureAsset(record: AssetScope & { assetRecordId: string }): boolean {
  return fixtureChoices.some(choice => fixtureAsset(record, choice) === record.assetRecordId);
}

export function fixtureReviewReferences(evidence: Evidence, status: "accepted" | "rejected" | "revoked") {
  return {
    sourceRecordId: fixtureId(syntheticMarket, "source-v1", evidence.evidenceId, evidence.assetRecordId),
    sourceVersion: 1,
    rationaleRecordId: fixtureId(syntheticMarket, "rationale-v1", evidence.evidenceId, status),
  };
}
