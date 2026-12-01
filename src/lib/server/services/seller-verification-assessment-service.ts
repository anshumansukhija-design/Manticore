import "server-only";

import { isDeepStrictEqual } from "node:util";
import type { ClientSession } from "mongoose";
import { z } from "zod";

import {
  sellerVerificationPolicySchema,
  evaluateSellerVerificationRequirements,
  type SellerVerificationRequirementStatus,
} from "../auth/seller-verification-policy";

import {
  canAccessPlatformRole,
} from "../auth/authorization-policy";

import {
  sellerVerificationSubjectRecordSchema,
  projectSellerVerificationSubject,
} from "../models/seller-verification-subject";

import {
  sellerVerificationEvidenceRecordSchema,
  sellerVerificationEvidenceReviewSchema,
  projectSellerVerificationEvidence,
} from "../models/seller-verification-evidence";

import {
  createEvidenceReviewRepository,
  type EvidenceReviewRepository,
} from "./seller-verification-evidence-review-service";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);

const revision = z.number()
  .int().positive().max(Number.MAX_SAFE_INTEGER);

const sequence = z.number()
  .int().min(0).max(Number.MAX_SAFE_INTEGER);

const timestamp = z.string().refine(value => {
  try {
    return new Date(value).toISOString() === value;
  } catch {
    return false;
  }
});

const commandSchema = z.object({
  applicationId: objectId,
}).strict();

const applicationSchema = z.object({
  applicationId: objectId,
  userId: objectId,
  applicationVersion: revision,
  identityRevision: revision,
  verificationSubjectRevision: sequence,
  sellerType: sellerVerificationPolicySchema.shape.sellerType,
  status: z.enum([
    "draft", "submitted", "underReview",
    "needsInformation", "approved",
    "rejected", "withdrawn",
  ]),
  updatedAt: timestamp,
}).strict();

const effectiveSchema = z.object({
  ok: z.literal(true),
  policy: sellerVerificationPolicySchema,
  revisionId: objectId,
  publicationSequence: revision,
  evaluatedAt: timestamp,
}).strict();

type Subject = z.infer<
  typeof sellerVerificationSubjectRecordSchema
>;

type Evidence = z.infer<
  typeof sellerVerificationEvidenceRecordSchema
>;

type Review = z.infer<
  typeof sellerVerificationEvidenceReviewSchema
>;

type Policy = z.infer<
  typeof sellerVerificationPolicySchema
>;

type GovernanceValidator = Parameters<
  EvidenceReviewRepository["resolvePolicy"]
>[1];

type ProjectedEvidence = Extract<
  ReturnType<typeof projectSellerVerificationEvidence>,
  { ok: true }
>["evidence"];

export type AssessmentRepository = Pick<
  EvidenceReviewRepository,
  "connect" |
  "runTransaction" |
  "findAccountStatus" |
  "listActiveGrants" |
  "findReviewApplication" |
  "findLatestSubject" |
  "resolvePolicy" |
  "findLatestEvidence" |
  "findLatestReview"
>;

/**
 * Trusted read-only adapters.
 *
 * Assessment scope authorization must establish
 * permission to assess the applicable market/entity.
 *
 * Evidence validation must check the actual protected
 * asset and source/rationale records, their integrity,
 * applicability, current validity and revocation.
 *
 * These adapters must not create external side effects.
 * No permissive production defaults exist.
 */
type AssessmentAuthorization = (
  context: Readonly<{
    actorUserId: string;
    actorRole: "applicant" | "admin";
    subject: Readonly<Subject>;
  }>,
  session: ClientSession,
) => Promise<boolean>;

type AcceptedEvidenceValidator = (
  context: Readonly<{
    subject: Readonly<Subject>;
    evidence: Readonly<Evidence>;
    review: Readonly<Review>;
    requirement: Readonly<Policy["requirements"][number]>;
    evaluatedAt: string;
    policyId: string;
    policyRevision: number;
    publicationSequence: number;
  }>,
  session: ClientSession,
) => Promise<boolean>;

type Failure =
  | "invalid"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "subject_stale"
  | "policy_unavailable"
  | "authorization_required"
  | "authorization_denied"
  | "evidence_validation_failed"
  | "unavailable";

type Result =
  | {
      ok: true;
      applicationId: string;
      applicationVersion: number;
      subjectRevision: number;
      policyId: string;
      policyRevision: number;
      publicationSequence: number;
      updatedAt: string;
      evaluatedAt: string;
      evidenceRequirementsMet: boolean;
      requirements: Array<{
        requirementId: string;
        status: SellerVerificationRequirementStatus;
      }>;
    }
  | { ok: false; code: Failure };

async function resolveActor(): Promise<unknown> {
  const { auth } = await import("../../../auth");
  const session = await auth();

  return (
    session?.user as { id?: unknown } | undefined
  )?.id;
}

/**
 * Read-only point-in-time onboarding assessment.
 *
 * An accepted result is NOT seller approval authority.
 * Sensitive mutations must independently revalidate
 * all records and establish concurrent revocation ordering.
 */
export async function assessSellerVerification(
  input: unknown,
  dependencies: {
    repository?: AssessmentRepository;
    resolveUserId?: () => Promise<unknown>;
    authorizeAssessment?: AssessmentAuthorization;
    validateGovernance?: GovernanceValidator;
    validateAcceptedEvidence?: AcceptedEvidenceValidator;
  } = {},
): Promise<Result> {
  const parsed = commandSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const {
    authorizeAssessment,
    validateGovernance,
    validateAcceptedEvidence,
  } = dependencies;

  if (
    !authorizeAssessment ||
    !validateGovernance ||
    !validateAcceptedEvidence
  ) {
    return {
      ok: false,
      code: "authorization_required",
    };
  }

  try {
    const actor = objectId.safeParse(
      await (dependencies.resolveUserId ?? resolveActor)(),
    );

    if (!actor.success) {
      return { ok: false, code: "unauthenticated" };
    }

    const repository =
      dependencies.repository ??
      createEvidenceReviewRepository();

    await repository.connect();

    return await repository.runTransaction<Result>(
      async session => {
        const accountStatus =
          await repository.findAccountStatus(
            actor.data, session,
          );

        if (accountStatus !== "active") {
          return { ok: false, code: "forbidden" };
        }

        const rawApplication =
          await repository.findReviewApplication(
            parsed.data.applicationId, session,
          );

        if (rawApplication === null) {
          return { ok: false, code: "not_found" };
        }

        const application =
          applicationSchema.parse(rawApplication);

        if (
          application.applicationId !==
            parsed.data.applicationId
        ) {
          return { ok: false, code: "not_found" };
        }

        const isApplicant =
          application.userId === actor.data;

        if (!isApplicant) {
          const grants =
            await repository.listActiveGrants(
              actor.data, session,
            );

          if (!canAccessPlatformRole({
            accountStatus,
            userId: actor.data,
            requiredRole: "admin",
            grants,
          })) {
            return { ok: false, code: "not_found" };
          }

          if (
            await repository.findAccountStatus(
              application.userId, session,
            ) !== "active"
          ) {
            return { ok: false, code: "forbidden" };
          }
        }

        // This service covers onboarding only.
        if (![
          "draft",
          "submitted",
          "underReview",
          "needsInformation",
        ].includes(application.status)) {
          return { ok: false, code: "conflict" };
        }

        const rawSubject =
          await repository.findLatestSubject(
            application.applicationId, session,
          );

        if (rawSubject === null) {
          return { ok: false, code: "subject_stale" };
        }

        const subject =
          sellerVerificationSubjectRecordSchema.parse(
            rawSubject,
          );

        if (
          subject.applicationId !== application.applicationId ||
          subject.applicationVersion !== application.applicationVersion ||
          subject.userId !== application.userId ||
          subject.subjectRevision !==
            application.verificationSubjectRevision ||
          subject.sourceIdentityRevision !==
            application.identityRevision ||
          subject.sellerType !== application.sellerType ||
          Date.parse(subject.sourceApplicationUpdatedAt) >
            Date.parse(application.updatedAt)
        ) {
          return { ok: false, code: "subject_stale" };
        }

        if (
          await authorizeAssessment(Object.freeze({
            actorUserId: actor.data,
            actorRole: isApplicant
              ? "applicant"
              : "admin",
            subject: Object.freeze({ ...subject }),
          }), session) !== true
        ) {
          return {
            ok: false,
            code: "authorization_denied",
          };
        }

        const projectedSubject =
          projectSellerVerificationSubject(subject);

        if (!projectedSubject) {
          throw new Error("Invalid verification subject");
        }

        const policyScope = {
          marketId: subject.marketId,
          sellerType: subject.sellerType,
        };

        const resolved =
          await repository.resolvePolicy(
            policyScope, validateGovernance, session,
          );

        if (!resolved.ok) {
          return {
            ok: false,
            code: "policy_unavailable",
          };
        }

        const effective = effectiveSchema.parse(resolved);

        if (
          effective.policy.marketId !== subject.marketId ||
          effective.policy.sellerType !== subject.sellerType ||
          Date.parse(effective.evaluatedAt) <
            Date.parse(subject.sourceApplicationUpdatedAt)
        ) {
          throw new Error("Invalid effective policy");
        }

        const projected: ProjectedEvidence[] = [];

        // Sequential reads keep all operations in the
        // same transaction and respect the policy's
        // maximum of 100 distinct requirements.
        for (const requirement of effective.policy.requirements) {
          const scope = {
            applicationId: application.applicationId,
            applicationVersion: application.applicationVersion,
            subjectRevision: subject.subjectRevision,
            policyId: effective.policy.policyId,
            policyRevision: effective.policy.policyRevision,
            requirementId: requirement.requirementId,
          };

          const rawEvidence =
            await repository.findLatestEvidence(
              scope, session,
            );

          // No matching record is a missing requirement.
          if (rawEvidence === null) {
            continue;
          }

          const evidence =
            sellerVerificationEvidenceRecordSchema.parse(
              rawEvidence,
            );

          if (
            evidence.userId !== application.userId ||
            evidence.submittedBy !== application.userId ||
            (Object.keys(scope) as (keyof typeof scope)[])
              .some(key => evidence[key] !== scope[key]) ||
            Date.parse(evidence.submittedAt) <
              Date.parse(subject.sourceApplicationUpdatedAt)
          ) {
            throw new Error("Invalid evidence provenance");
          }

          const rawReview =
            await repository.findLatestReview(
              evidence.evidenceId, session,
            );

          const review = rawReview === null
            ? null
            : sellerVerificationEvidenceReviewSchema.parse(
                rawReview,
              );

          const projection =
            projectSellerVerificationEvidence({
              submission: evidence,
              latestReview: review,
              evaluatedAt: effective.evaluatedAt,
            });

          if (!projection.ok) {
            throw new Error("Invalid evidence review");
          }

          // Current onboarding review lifecycle permits
          // one initial decision and one later revocation.
          if (
            review &&
            review.reviewSequence !==
              (review.status === "revoked" ? 2 : 1)
          ) {
            throw new Error("Invalid review sequence");
          }

          if (
            review?.status === "accepted" &&
            await validateAcceptedEvidence(Object.freeze({
              subject: Object.freeze({ ...subject }),
              evidence: Object.freeze({ ...evidence }),
              review: Object.freeze({ ...review }),
              requirement: Object.freeze({ ...requirement }),
              evaluatedAt: effective.evaluatedAt,
              policyId: effective.policy.policyId,
              policyRevision: effective.policy.policyRevision,
              publicationSequence:
                effective.publicationSequence,
            }), session) !== true
          ) {
            return {
              ok: false,
              code: "evidence_validation_failed",
            };
          }

          projected.push(projection.evidence);
        }

        // Refresh time-dependent governance validity
        // after potentially expensive evidence checks.
        // Snapshot reads do not establish ordering
        // against concurrent revocation.
        const refreshed =
          await repository.resolvePolicy(
            policyScope, validateGovernance, session,
          );

        if (!refreshed.ok) {
          return {
            ok: false,
            code: "policy_unavailable",
          };
        }

        const finalPolicy =
          effectiveSchema.parse(refreshed);

        if (
          !isDeepStrictEqual(
            finalPolicy.policy, effective.policy,
          ) ||
          finalPolicy.revisionId !== effective.revisionId ||
          finalPolicy.publicationSequence !==
            effective.publicationSequence ||
          Date.parse(finalPolicy.evaluatedAt) <
            Date.parse(effective.evaluatedAt)
        ) {
          return { ok: false, code: "conflict" };
        }

        const assessment =
          evaluateSellerVerificationRequirements({
            policy: finalPolicy.policy,
            subject: projectedSubject,
            evidence: projected,
            evaluatedAt: finalPolicy.evaluatedAt,
          });

        if (!assessment.ok) {
          throw new Error("Invalid verification assessment");
        }

        return {
          ok: true,
          applicationId: application.applicationId,
          applicationVersion: application.applicationVersion,
          subjectRevision: subject.subjectRevision,
          policyId: finalPolicy.policy.policyId,
          policyRevision: finalPolicy.policy.policyRevision,
          publicationSequence: finalPolicy.publicationSequence,
          updatedAt: application.updatedAt,
          evaluatedAt: finalPolicy.evaluatedAt,

          evidenceRequirementsMet:
            assessment.evidenceRequirementsMet,

          requirements: assessment.requirements,
        };
      },
    );
  } catch {
    return { ok: false, code: "unavailable" };
  }
}
