import "server-only";

import { randomUUID } from "node:crypto";
import { Types, type ClientSession } from "mongoose";
import { z } from "zod";

import { SellerApplication } from "../models/seller-application";
import { AuditEvent } from "../models/audit-event";

import {
  SellerVerificationEvidenceReview,
  sellerVerificationEvidenceRecordSchema,
  sellerVerificationEvidenceReviewSchema,
  projectSellerVerificationEvidence,
} from "../models/seller-verification-evidence";

import {
  sellerVerificationSubjectRecordSchema,
} from "../models/seller-verification-subject";

import {
  sellerVerificationPolicySchema,
} from "../auth/seller-verification-policy";

import {
  canAccessPlatformRole,
  type TrustedAccessGrant,
} from "../auth/authorization-policy";

import {
  createSellerReviewStartRepository,
} from "./seller-application-service";

import {
  createEvidenceSubmissionRepository,
  type EvidenceSubmissionRepository,
} from "./seller-verification-evidence-submission-service";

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
  expectedUpdatedAt: timestamp,
  expectedSubjectRevision: revision,
  expectedPolicyId: objectId,
  expectedPolicyRevision: revision,
  expectedPublicationSequence: revision.nullable(),
  requirementId:
    sellerVerificationEvidenceRecordSchema.shape.requirementId,

  evidenceId: objectId,
  expectedEvidenceRevision: revision,
  expectedReviewSequence: sequence,

  status: z.enum(["accepted", "rejected", "revoked"]),
  sourceRecordId: objectId,
  sourceVersion: revision,
  rationaleRecordId: objectId,
  expiresAt: timestamp.nullable(),
}).strict().refine(command =>
  command.status === "revoked"
    ? command.expectedPublicationSequence === null &&
      command.expiresAt === null
    : command.expectedPublicationSequence !== null &&
      (command.status === "accepted" ||
        command.expiresAt === null),
);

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

type Command = z.infer<typeof commandSchema>;
type Application = z.infer<typeof applicationSchema>;

type Evidence = z.infer<
  typeof sellerVerificationEvidenceRecordSchema
>;

type Review = z.infer<
  typeof sellerVerificationEvidenceReviewSchema
>;

type Subject = z.infer<
  typeof sellerVerificationSubjectRecordSchema
>;

type GovernanceValidator = Parameters<
  EvidenceSubmissionRepository["resolvePolicy"]
>[1];

/**
 * Trusted internal adapter.
 *
 * Must verify actual source/rationale records, protected
 * asset identity, applicable market authorization,
 * decision-specific reviewer authority and fresh
 * action-bound step-up.
 *
 * Must also establish concurrent revocation ordering
 * before production use. No production default.
 *
 * External irreversible side effects are prohibited
 * because a transaction callback can be retried.
 */
type ReviewAuthorization = (
  context: Readonly<{
    command: Readonly<Command>;
    application: Readonly<Application>;
    subject: Readonly<Subject>;
    evidence: Readonly<Evidence>;
    previousReview: Readonly<Review> | null;
    review: Readonly<Review>;
    requestId: string;
  }>,
  session: ClientSession,
) => Promise<boolean>;

export type EvidenceReviewRepository = Pick<
  EvidenceSubmissionRepository,
  "connect" |
  "runTransaction" |
  "findAccountStatus" |
  "findLatestSubject" |
  "findLatestEvidence" |
  "resolvePolicy" |
  "contendMarket" |
  "advanceApplication"
> & {
  listActiveGrants(
    userId: string,
    session: ClientSession,
  ): Promise<TrustedAccessGrant[]>;

  findReviewApplication(
    applicationId: string,
    session: ClientSession,
  ): Promise<unknown | null>;

  findLatestReview(
    evidenceId: string,
    session: ClientSession,
  ): Promise<unknown | null>;

  appendReview(
    review: Review,
    session: ClientSession,
  ): Promise<void>;

  appendReviewAudit(
    review: Review,
    applicationId: string,
    requestId: string,
    session: ClientSession,
  ): Promise<void>;
};

type Failure =
  | "invalid"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "subject_stale"
  | "authorization_required"
  | "authorization_denied"
  | "policy_unavailable"
  | "requirement_unavailable"
  | "expiry_required"
  | "unavailable";

type Result =
  | {
      ok: true;
      evidenceId: string;
      reviewRecordId: string;
      reviewSequence: number;
      status: Review["status"];
      expiresAt: string | null;
      updatedAt: string;
    }
  | { ok: false; code: Failure };

class ReviewDenied extends Error {
  constructor(readonly code: Failure) {
    super(code);
  }
}

async function resolveActor(): Promise<unknown> {
  const { auth } = await import("../../../auth");
  const session = await auth();

  return (
    session?.user as { id?: unknown } | undefined
  )?.id;
}

/**
 * Review current onboarding evidence only.
 *
 * Evidence acceptance does not approve an applicant,
 * create a SellerProfile or grant seller access.
 */
export async function reviewSellerVerificationEvidence(
  input: unknown,
  dependencies: {
    repository?: EvidenceReviewRepository;
    resolveUserId?: () => Promise<unknown>;
    authorizeReview?: ReviewAuthorization;
    validateGovernance?: GovernanceValidator;
    now?: () => Date;
  } = {},
): Promise<Result> {
  const parsed = commandSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const command = parsed.data;

  const {
    authorizeReview,
    validateGovernance,
  } = dependencies;

  if (
    !authorizeReview ||
    (command.status !== "revoked" && !validateGovernance)
  ) {
    return {
      ok: false,
      code: "authorization_required",
    };
  }

  try {
    const actor = objectId.safeParse(
      await (
        dependencies.resolveUserId ?? resolveActor
      )(),
    );

    if (!actor.success) {
      return { ok: false, code: "unauthenticated" };
    }

    const repository =
      dependencies.repository ??
      createEvidenceReviewRepository();

    const clock =
      dependencies.now ?? (() => new Date());

    const requestId = randomUUID();

    await repository.connect();

    return await repository.runTransaction<Result>(
      async session => {
        const accountStatus =
          await repository.findAccountStatus(
            actor.data, session,
          );

        if (accountStatus !== "active") {
          throw new ReviewDenied("forbidden");
        }

        const grants = await repository.listActiveGrants(
          actor.data, session,
        );

        if (!canAccessPlatformRole({
          accountStatus,
          userId: actor.data,
          requiredRole: "admin",
          grants,
        })) {
          throw new ReviewDenied("forbidden");
        }

        const rawApplication =
          await repository.findReviewApplication(
            command.applicationId,
            session,
          );

        if (rawApplication === null) {
          throw new ReviewDenied("not_found");
        }

        const application =
          applicationSchema.parse(rawApplication);

        if (
          application.applicationId !==
            command.applicationId
        ) {
          throw new ReviewDenied("not_found");
        }

        if (application.userId === actor.data) {
          throw new ReviewDenied("forbidden");
        }

        const revoking =
          command.status === "revoked";

        if (
          application.status !== "underReview" &&
          !(revoking &&
            application.status === "needsInformation")
        ) {
          throw new ReviewDenied("conflict");
        }

        if (
          !revoking &&
          await repository.findAccountStatus(
            application.userId, session,
          ) !== "active"
        ) {
          throw new ReviewDenied("forbidden");
        }

        if (
          application.updatedAt !==
            command.expectedUpdatedAt ||
          application.verificationSubjectRevision !==
            command.expectedSubjectRevision
        ) {
          throw new ReviewDenied("conflict");
        }

        const rawSubject =
          await repository.findLatestSubject(
            application.applicationId, session,
          );

        if (rawSubject === null) {
          throw new ReviewDenied("subject_stale");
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
          throw new ReviewDenied("subject_stale");
        }

        const scope = {
          applicationId: application.applicationId,
          applicationVersion: application.applicationVersion,
          subjectRevision: subject.subjectRevision,
          policyId: command.expectedPolicyId,
          policyRevision: command.expectedPolicyRevision,
          requirementId: command.requirementId,
        };

        const rawEvidence =
          await repository.findLatestEvidence(
            scope, session,
          );

        if (rawEvidence === null) {
          throw new ReviewDenied("not_found");
        }

        const evidence =
          sellerVerificationEvidenceRecordSchema.parse(
            rawEvidence,
          );

        if (
          evidence.userId !== application.userId ||
          evidence.submittedBy !== application.userId ||
          (Object.keys(scope) as (keyof typeof scope)[])
            .some(key => evidence[key] !== scope[key])
        ) {
          throw new Error("Invalid evidence scope");
        }

        if (
          evidence.evidenceId !== command.evidenceId ||
          evidence.evidenceRevision !==
            command.expectedEvidenceRevision
        ) {
          throw new ReviewDenied("conflict");
        }

        if (
          evidence.userId === actor.data ||
          evidence.submittedBy === actor.data
        ) {
          throw new ReviewDenied("forbidden");
        }

        const rawReview =
          await repository.findLatestReview(
            evidence.evidenceId, session,
          );

        const previousReview = rawReview === null
          ? null
          : sellerVerificationEvidenceReviewSchema.parse(
              rawReview,
            );

        const reviewedAt = clock().toISOString();

        if (
          Date.parse(evidence.submittedAt) <
            Date.parse(subject.sourceApplicationUpdatedAt)
        ) {
          throw new Error("Invalid evidence chronology");
        }

        const previousProjection =
          projectSellerVerificationEvidence({
            submission: evidence,
            latestReview: previousReview,
            evaluatedAt: reviewedAt,
          });

        if (!previousProjection.ok) {
          throw new Error("Invalid review history");
        }

        if (
          (previousReview?.reviewSequence ?? 0) !==
            command.expectedReviewSequence
        ) {
          throw new ReviewDenied("conflict");
        }

        const previousStatus =
          previousProjection.evidence.status;

        if (
          revoking
            ? previousStatus !== "accepted"
            : previousStatus !== "pending"
        ) {
          throw new ReviewDenied("conflict");
        }

        const review =
          sellerVerificationEvidenceReviewSchema.parse({
            reviewRecordId:
              new Types.ObjectId().toHexString(),

            evidenceId: evidence.evidenceId,

            reviewSequence:
              revision.parse(
                command.expectedReviewSequence + 1,
              ),

            reviewerUserId: actor.data,

            sourceRecordId: command.sourceRecordId,
            sourceVersion: command.sourceVersion,
            rationaleRecordId: command.rationaleRecordId,

            status: command.status,
            reviewedAt,
            expiresAt: command.expiresAt,
          });

        if (
          await authorizeReview(Object.freeze({
            command: Object.freeze({ ...command }),
            application: Object.freeze({ ...application }),
            subject: Object.freeze({ ...subject }),
            evidence: Object.freeze({ ...evidence }),

            previousReview: previousReview
              ? Object.freeze({ ...previousReview })
              : null,

            review: Object.freeze({ ...review }),
            requestId,
          }), session) !== true
        ) {
          throw new ReviewDenied("authorization_denied");
        }

        // Withdrawal of a policy must not prevent
        // authorized revocation of current acceptance.
        if (!revoking) {
          if (!validateGovernance) {
            throw new ReviewDenied(
              "authorization_required",
            );
          }

          const resolved =
            await repository.resolvePolicy({
              marketId: subject.marketId,
              sellerType: subject.sellerType,
            }, validateGovernance, session);

          if (!resolved.ok) {
            throw new ReviewDenied(
              "policy_unavailable",
            );
          }

          const effective =
            effectiveSchema.parse(resolved);

          if (
            effective.policy.marketId !== subject.marketId ||
            effective.policy.sellerType !== subject.sellerType ||
            effective.policy.policyId !== evidence.policyId ||
            effective.policy.policyRevision !== evidence.policyRevision ||
            effective.publicationSequence !==
              command.expectedPublicationSequence
          ) {
            throw new ReviewDenied("conflict");
          }

          const requirement =
            effective.policy.requirements.find(
              item =>
                item.requirementId === evidence.requirementId,
            );

          if (!requirement) {
            throw new ReviewDenied(
              "requirement_unavailable",
            );
          }

          if (
            review.status === "accepted" &&
            requirement.requiresExpiry &&
            review.expiresAt === null
          ) {
            throw new ReviewDenied("expiry_required");
          }
        }

        const finalTime = clock().toISOString();

        if (
          Date.parse(finalTime) <
            Date.parse(review.reviewedAt)
        ) {
          throw new Error("Server clock moved backwards");
        }

        if (
          review.expiresAt !== null &&
          Date.parse(review.expiresAt) <=
            Date.parse(finalTime)
        ) {
          throw new ReviewDenied("invalid");
        }

        const updatedAt = new Date(Math.max(
          Date.parse(finalTime),
          Date.parse(application.updatedAt) + 1,
        ));

        if (!Number.isFinite(updatedAt.getTime())) {
          throw new Error("Invalid concurrency token");
        }

        await repository.contendMarket?.(subject, session);
        // Serialize review with application edits,
        // resubmission, evidence replacement and other
        // review decisions.
        if (
          !await repository.advanceApplication(
            application,
            updatedAt,
            session,
          )
        ) {
          throw new ReviewDenied("conflict");
        }

        await repository.appendReview(review, session);

        await repository.appendReviewAudit(
          review,
          application.applicationId,
          requestId,
          session,
        );

        return {
          ok: true,
          evidenceId: review.evidenceId,
          reviewRecordId: review.reviewRecordId,
          reviewSequence: review.reviewSequence,
          status: review.status,
          expiresAt: review.expiresAt,
          updatedAt: updatedAt.toISOString(),
        };
      },
    );
  } catch (error) {
    const duplicate =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000;

    return {
      ok: false,
      code: error instanceof ReviewDenied
        ? error.code
        : duplicate ? "conflict" : "unavailable",
    };
  }
}

export function createEvidenceReviewRepository():
  EvidenceReviewRepository {
  const base =
    createEvidenceSubmissionRepository();

  const admin =
    createSellerReviewStartRepository();

  return {
    connect: base.connect,
    runTransaction: base.runTransaction,
    findAccountStatus: base.findAccountStatus,
    findLatestSubject: base.findLatestSubject,
    findLatestEvidence: base.findLatestEvidence,
    resolvePolicy: base.resolvePolicy,
    contendMarket: base.contendMarket,
    advanceApplication: base.advanceApplication,
    listActiveGrants: admin.listActiveGrants,

    async findReviewApplication(applicationId, session) {
      const row =
        await SellerApplication.findById(applicationId)
          .session(session);

      return row ? {
        applicationId: row._id.toString(),
        userId: row.userId.toString(),
        applicationVersion: row.applicationVersion,
        identityRevision: row.identityRevision,

        verificationSubjectRevision:
          row.verificationSubjectRevision,

        sellerType: row.sellerType,
        status: row.status,
        updatedAt: row.updatedAt.toISOString(),
      } : null;
    },

    async findLatestReview(evidenceId, session) {
      const row =
        await SellerVerificationEvidenceReview
          .findOne({ evidenceId })
          .sort({ reviewSequence: -1 })
          .session(session);

      return row ? {
        reviewRecordId: row._id.toString(),
        evidenceId: row.evidenceId.toString(),
        reviewSequence: row.reviewSequence,

        reviewerUserId:
          row.reviewerUserId.toString(),

        sourceRecordId:
          row.sourceRecordId.toString(),

        sourceVersion: row.sourceVersion,

        rationaleRecordId:
          row.rationaleRecordId.toString(),

        status: row.status,
        reviewedAt: row.reviewedAt.toISOString(),

        expiresAt:
          row.expiresAt?.toISOString() ?? null,
      } : null;
    },

    async appendReview(review, session) {
      const { reviewRecordId, ...fields } = review;

      await SellerVerificationEvidenceReview.create(
        [{
          ...fields,
          _id: reviewRecordId,

          reviewedAt:
            new Date(review.reviewedAt),

          expiresAt: review.expiresAt === null
            ? null
            : new Date(review.expiresAt),
        }],
        { session },
      );
    },

    async appendReviewAudit(
      review,
      applicationId,
      requestId,
      session,
    ) {
      await AuditEvent.create([{
        actorType: "user",

        actorUserId:
          review.reviewerUserId,

        action:
          "seller.verification.evidence_" +
          review.status,

        targetType:
          "seller_verification_evidence_review",

        targetId: review.reviewRecordId,
        scopeType: "seller_application",
        scopeId: applicationId,
        outcome: "success",
        requestId,

        changedFields: [
          "reviewSequence",
          "status",
          "reviewedAt",
          "expiresAt",
          "updatedAt",
        ],
      }], { session });
    },
  };
}
