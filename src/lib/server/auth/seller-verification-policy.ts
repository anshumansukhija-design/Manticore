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
