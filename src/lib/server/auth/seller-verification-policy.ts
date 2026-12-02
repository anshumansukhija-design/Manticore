import "server-only";
import { z } from "zod";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);

const revision = z.number()
  .int()
  .positive()
  .max(Number.MAX_SAFE_INTEGER);

const identifier = z.string()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:[-_.][a-z0-9]+)*$/);

const utcTimestamp = z.string().refine(value => {
  try {
    return new Date(value).toISOString() === value;
  } catch {
    return false;
  }
});

const sellerType = z.enum(["individual", "business"]);

const requirementSchema = z.object({
  requirementId: identifier,
  requiresExpiry: z.boolean(),
  maxAgeDays: z.number().int().min(1).max(36500).nullable(),
}).strict();

export const sellerVerificationPolicySchema = z.object({
  policyId: objectId,
  policyRevision: revision,
  marketId: identifier,
  sellerType,
  requirements: z.array(requirementSchema)
    .min(1)
    .max(100)
    .refine(items =>
      new Set(items.map(item => item.requirementId)).size ===
      items.length,
    ),
}).strict();

const subjectSchema = z.object({
  applicationId: objectId,
  applicationVersion: revision,
  subjectRevision: revision,
  marketId: identifier,
  sellerType,
}).strict();

const evidenceSchema = z.object({
  evidenceId: objectId,
  applicationId: objectId,
  applicationVersion: revision,
  subjectRevision: revision,
  policyId: objectId,
  policyRevision: revision,
  requirementId: identifier,
  status: z.enum([
    "pending",
    "accepted",
    "rejected",
    "revoked",
  ]),
  reviewedAt: utcTimestamp.nullable(),
  expiresAt: utcTimestamp.nullable(),
  reviewRecordId: objectId.nullable(),
}).strict().refine(item => {
  if (item.status === "pending") {
    return item.reviewedAt === null &&
      item.reviewRecordId === null;
  }

  return item.reviewedAt !== null &&
    item.reviewRecordId !== null;
});

const evaluationSchema = z.object({
  policy: sellerVerificationPolicySchema,
  subject: subjectSchema,
  evidence: z.array(evidenceSchema).max(100),
  evaluatedAt: utcTimestamp,
}).strict();

export type SellerVerificationRequirementStatus =
  | "missing"
  | "pending"
  | "rejected"
  | "revoked"
  | "expired"
  | "stale"
  | "accepted";

export type SellerVerificationEvaluation =
  | {
      ok: true;
      evidenceRequirementsMet: boolean;
      requirements: Array<{
        requirementId: string;
        status: SellerVerificationRequirementStatus;
      }>;
    }
  | {
      ok: false;
      code:
        | "invalid"
        | "policy_mismatch"
        | "evidence_mismatch"
        | "duplicate_evidence";
    };

/**
 * Internal evaluation only.
 *
 * All inputs must originate from trusted server records.
 * This function does not authenticate callers, publish policies,
 * verify documents, authorize approval or create access grants.
 */
export function evaluateSellerVerificationRequirements(
  input: unknown,
): SellerVerificationEvaluation {
  const parsed = evaluationSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const {
    policy,
    subject,
    evidence,
    evaluatedAt,
  } = parsed.data;

  if (
    policy.marketId !== subject.marketId ||
    policy.sellerType !== subject.sellerType
  ) {
    return { ok: false, code: "policy_mismatch" };
  }

  const required = new Set(
    policy.requirements.map(item => item.requirementId),
  );

  const evidenceIds = new Set<string>();
  const byRequirement = new Map<
    string,
    z.infer<typeof evidenceSchema>
  >();

  const now = Date.parse(evaluatedAt);

  for (const item of evidence) {
    if (
      item.applicationId !== subject.applicationId ||
      item.applicationVersion !== subject.applicationVersion ||
      item.subjectRevision !== subject.subjectRevision ||
      item.policyId !== policy.policyId ||
      item.policyRevision !== policy.policyRevision ||
      !required.has(item.requirementId)
    ) {
      return { ok: false, code: "evidence_mismatch" };
    }

    if (
      evidenceIds.has(item.evidenceId) ||
      byRequirement.has(item.requirementId)
    ) {
      return { ok: false, code: "duplicate_evidence" };
    }

    if (item.reviewedAt !== null) {
      const reviewed = Date.parse(item.reviewedAt);

      if (
        reviewed > now ||
        (item.expiresAt !== null &&
          Date.parse(item.expiresAt) <= reviewed)
      ) {
        return { ok: false, code: "invalid" };
      }
    }

    evidenceIds.add(item.evidenceId);
    byRequirement.set(item.requirementId, item);
  }

  const requirements = policy.requirements.map(
    requirement => {
      const item = byRequirement.get(
        requirement.requirementId,
      );

      let status: SellerVerificationRequirementStatus;

      if (!item) {
        status = "missing";
      } else if (item.status !== "accepted") {
        status = item.status;
      } else if (
        item.expiresAt !== null &&
        Date.parse(item.expiresAt) <= now
      ) {
        status = "expired";
      } else if (
        requirement.requiresExpiry &&
        item.expiresAt === null
      ) {
        status = "stale";
      } else if (
        requirement.maxAgeDays !== null &&
        item.reviewedAt !== null &&
        now - Date.parse(item.reviewedAt) >=
          requirement.maxAgeDays * 86_400_000
      ) {
        status = "stale";
      } else {
        status = "accepted";
      }

      return {
        requirementId: requirement.requirementId,
        status,
      };
    },
  );

  return {
    ok: true,
    evidenceRequirementsMet: requirements.every(
      item => item.status === "accepted",
    ),
    requirements,
  };
}


export const sellerVerificationPublicationSchema =
  z.object({
    policyId: objectId,
    policyRevision: revision,
    revisionId: objectId,
    publicationSequence: revision,
    marketId: identifier,
    sellerType,
    action: z.enum(["publish", "withdraw"]),
    actorUserId: objectId,
    approvalRecordId: objectId.nullable(),
    recordedAt: utcTimestamp,
  }).strict().refine(record =>
    record.action === "publish"
      ? record.approvalRecordId !== null
      : record.approvalRecordId === null,
  );

const selectionSchema = z.object({
  scope: z.object({
    policyId: objectId,
    marketId: identifier,
    sellerType,
  }).strict(),

  latestPublication:
    sellerVerificationPublicationSchema.nullable(),

  candidate: z.object({
    revisionId: objectId,
    policy: sellerVerificationPolicySchema,
  }).strict().nullable(),

  evaluatedAt: utcTimestamp,
}).strict();

export type SellerVerificationRevisionSelection =
  | {
      ok: true;
      policy: z.infer<
        typeof sellerVerificationPolicySchema
      >;
      revisionId: string;
      publicationSequence: number;
      approvalRecordId: string;
    }
  | {
      ok: false;
      code:
        | "invalid"
        | "unpublished"
        | "withdrawn"
        | "publication_mismatch";
    };

/**
 * Structural selection only, not authorization.
 *
 * A future trusted repository must supply the actual latest
 * publication record. Approval references must independently
 * be authenticated and checked for scope, validity and revocation.
 *
 * Do not use this function alone to approve sellers or activate
 * verification policies.
 */
export function selectPublishedSellerVerificationRevision(
  input: unknown,
): SellerVerificationRevisionSelection {
  const parsed = selectionSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const {
    scope,
    latestPublication: publication,
    candidate,
    evaluatedAt,
  } = parsed.data;

  if (!publication) {
    return { ok: false, code: "unpublished" };
  }

  if (
    publication.policyId !== scope.policyId ||
    publication.marketId !== scope.marketId ||
    publication.sellerType !== scope.sellerType ||
    Date.parse(publication.recordedAt) >
      Date.parse(evaluatedAt)
  ) {
    return {
      ok: false,
      code: "publication_mismatch",
    };
  }

  if (publication.action === "withdraw") {
    return { ok: false, code: "withdrawn" };
  }

  if (
    !candidate ||
    candidate.revisionId !== publication.revisionId ||
    candidate.policy.policyId !== publication.policyId ||
    candidate.policy.policyRevision !==
      publication.policyRevision ||
    candidate.policy.marketId !== publication.marketId ||
    candidate.policy.sellerType !== publication.sellerType ||
    publication.approvalRecordId === null
  ) {
    return {
      ok: false,
      code: "publication_mismatch",
    };
  }

  return {
    ok: true,
    policy: candidate.policy,
    revisionId: candidate.revisionId,
    publicationSequence:
      publication.publicationSequence,
    approvalRecordId:
      publication.approvalRecordId,
  };
}


export const sellerVerificationApprovalSchema = z.object({
  approvalRecordId: objectId,
  policyId: objectId,
  policyRevision: revision,
  revisionId: objectId,
  marketId: identifier,
  sellerType,
  approvedBy: objectId,
  governanceDecisionId: objectId,
  approvedAt: utcTimestamp,
  expiresAt: utcTimestamp,
}).strict().refine(record =>
  Date.parse(record.expiresAt) >
    Date.parse(record.approvedAt),
);

export const sellerVerificationApprovalRevocationSchema =
  z.object({
    approvalRecordId: objectId,
    revokedBy: objectId,
    recordedAt: utcTimestamp,
    reasonCode: z.enum([
      "approvalWithdrawn",
      "governanceDecisionInvalidated",
      "policyRequirementsChanged",
      "securityOrIntegrityConcern",
    ]),
  }).strict();

const approvedSelectionSchema = selectionSchema.extend({
  approval: sellerVerificationApprovalSchema.nullable(),

  revocation:
    sellerVerificationApprovalRevocationSchema.nullable(),

  candidateAuthorUserId: objectId.nullable(),
  candidateCreatedAt: utcTimestamp.nullable(),
}).strict();

export type ApprovedSellerVerificationSelection =
  | Extract<
      SellerVerificationRevisionSelection,
      { ok: true }
    >
  | {
      ok: false;
      code:
        | Extract<
            SellerVerificationRevisionSelection,
            { ok: false }
          >["code"]
        | "approval_missing"
        | "approval_mismatch"
        | "approval_expired"
        | "approval_revoked"
        | "approval_conflict";
    };

/**
 * Structural approval-evidence validation.
 *
 * Inputs must be loaded from trusted authoritative records.
 * The caller must establish actual governance authorization,
 * latest publication and revocation state, and data integrity.
 *
 * This is not a publication service or seller approval service.
 */
export function selectApprovedSellerVerificationRevision(
  input: unknown,
): ApprovedSellerVerificationSelection {
  const parsed = approvedSelectionSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const {
    scope,
    latestPublication,
    candidate,
    evaluatedAt,
    approval,
    revocation,
    candidateAuthorUserId,
    candidateCreatedAt,
  } = parsed.data;

  const selected =
    selectPublishedSellerVerificationRevision({
      scope,
      latestPublication,
      candidate,
      evaluatedAt,
    });

  if (!selected.ok) {
    return selected;
  }

  if (!approval) {
    return { ok: false, code: "approval_missing" };
  }

  if (
    !latestPublication ||
    !candidateAuthorUserId ||
    !candidateCreatedAt ||
    approval.approvalRecordId !==
      selected.approvalRecordId ||
    approval.policyId !== selected.policy.policyId ||
    approval.policyRevision !==
      selected.policy.policyRevision ||
    approval.revisionId !== selected.revisionId ||
    approval.marketId !== selected.policy.marketId ||
    approval.sellerType !== selected.policy.sellerType
  ) {
    return { ok: false, code: "approval_mismatch" };
  }

  if (approval.approvedBy === candidateAuthorUserId) {
    return { ok: false, code: "approval_conflict" };
  }

  const approvedAt = Date.parse(approval.approvedAt);
  const expiresAt = Date.parse(approval.expiresAt);
  const publishedAt =
    Date.parse(latestPublication.recordedAt);
  const now = Date.parse(evaluatedAt);

  if (
    approvedAt < Date.parse(candidateCreatedAt) ||
    approvedAt > publishedAt ||
    approvedAt > now ||
    publishedAt >= expiresAt
  ) {
    return { ok: false, code: "approval_mismatch" };
  }

  if (revocation) {
    if (
      revocation.approvalRecordId !==
        approval.approvalRecordId ||
      Date.parse(revocation.recordedAt) < approvedAt ||
      Date.parse(revocation.recordedAt) > now
    ) {
      return {
        ok: false,
        code: "approval_mismatch",
      };
    }

    return { ok: false, code: "approval_revoked" };
  }

  if (expiresAt <= now) {
    return { ok: false, code: "approval_expired" };
  }

  return selected;
}
