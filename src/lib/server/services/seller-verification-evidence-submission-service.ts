import "server-only";

import { advanceSellerApprovalFence } from "./seller-approval-fence";

import { randomUUID } from "node:crypto";
import { Types, type ClientSession } from "mongoose";
import { z } from "zod";

import { SellerApplication } from "../models/seller-application";
import { AuditEvent } from "../models/audit-event";

import {
  SellerVerificationEvidenceSubmission,
  sellerVerificationEvidenceRecordSchema,
} from "../models/seller-verification-evidence";

import {
  sellerVerificationSubjectRecordSchema,
} from "../models/seller-verification-subject";

import {
  sellerVerificationPolicySchema,
} from "../auth/seller-verification-policy";

import {
  createSubjectRepository,
  type SubjectRepository,
} from "./seller-verification-subject-service";

import {
  resolveEffectiveSellerVerificationPolicy,
  type EffectivePolicyResult,
} from "./seller-verification-effective-policy";

import {
  createPublicationRepository,
} from "./seller-verification-publication-service";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);

const revision = z.number()
  .int()
  .positive()
  .max(Number.MAX_SAFE_INTEGER);

const sequence = z.number()
  .int()
  .min(0)
  .max(Number.MAX_SAFE_INTEGER);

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
  expectedPublicationSequence: revision,
  expectedEvidenceRevision: sequence,
  requirementId:
    sellerVerificationEvidenceRecordSchema.shape.requirementId,
  assetRecordId: objectId,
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

type Application = z.infer<typeof applicationSchema>;

type Evidence = z.infer<
  typeof sellerVerificationEvidenceRecordSchema
>;

type EvidenceScope = Pick<
  Evidence,
  "applicationId" |
  "applicationVersion" |
  "subjectRevision" |
  "policyId" |
  "policyRevision" |
  "requirementId"
>;

type PolicyScope = Pick<
  z.infer<typeof sellerVerificationPolicySchema>,
  "marketId" | "sellerType"
>;

type GovernanceValidator = NonNullable<
  NonNullable<
    Parameters<
      typeof resolveEffectiveSellerVerificationPolicy
    >[1]
  >["validateGovernance"]
>;

type AuthorizationContext = EvidenceScope & {
  userId: string;
  marketId: string;
  sellerType: Application["sellerType"];
  identityRevision: number;
  assetRecordId: string;
  publicationSequence: number;
};

/**
 * Trusted transaction-bound adapter only.
 *
 * Must validate the exact asset, applicant ownership,
 * immutable content identity, safety and market eligibility.
 *
 * Before production use, this boundary must enforce
 * concurrent account, asset and authorization revocation.
 *
 * No production adapter exists.
 */
type SubmissionAuthorization = (
  context: Readonly<AuthorizationContext>,
  session: ClientSession,
) => Promise<boolean>;

export type EvidenceSubmissionRepository = Pick<
  SubjectRepository,
  "connect" |
  "runTransaction" |
  "findAccountStatus" |
  "findApplication" |
  "findLatestSubject"
> & {
  resolvePolicy(
    scope: PolicyScope,
    validateGovernance: GovernanceValidator,
    session: ClientSession,
  ): Promise<EffectivePolicyResult>;

  contendMarket?(scope: PolicyScope, session: ClientSession): Promise<number>;

  findLatestEvidence(
    scope: EvidenceScope,
    session: ClientSession,
  ): Promise<unknown | null>;

  advanceApplication(
    application: Application,
    updatedAt: Date,
    session: ClientSession,
  ): Promise<boolean>;

  appendEvidence(
    record: Evidence,
    session: ClientSession,
  ): Promise<void>;

  appendAudit(
    record: Evidence,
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
  | "authorization_required"
  | "authorization_denied"
  | "subject_stale"
  | "policy_unavailable"
  | "requirement_unavailable"
  | "unavailable";

type Result =
  | {
      ok: true;
      evidenceId: string;
      requirementId: string;
      evidenceRevision: number;
      status: "pending";
      updatedAt: string;
    }
  | { ok: false; code: Failure };

class SubmissionDenied extends Error {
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
 * Internal submission orchestration.
 *
 * The command contains concurrency expectations,
 * not authoritative identity, policy or approval claims.
 *
 * No evidence is reviewed or accepted by this operation.
 */
export async function submitSellerVerificationEvidence(
  input: unknown,
  dependencies: {
    repository?: EvidenceSubmissionRepository;
    resolveUserId?: () => Promise<unknown>;
    authorizeSubmission?: SubmissionAuthorization;
    validateGovernance?: GovernanceValidator;
  } = {},
): Promise<Result> {
  const parsed = commandSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const {
    authorizeSubmission,
    validateGovernance,
  } = dependencies;

  if (!authorizeSubmission || !validateGovernance) {
    return {
      ok: false,
      code: "authorization_required",
    };
  }

  const command = parsed.data;

  try {
    const actor = objectId.safeParse(
      await (dependencies.resolveUserId ?? resolveActor)(),
    );

    if (!actor.success) {
      return { ok: false, code: "unauthenticated" };
    }

    const repository =
      dependencies.repository ??
      createEvidenceSubmissionRepository();

    const requestId = randomUUID();

    await repository.connect();

    return await repository.runTransaction<Result>(
      async session => {
        if (
          await repository.findAccountStatus(
            actor.data, session,
          ) !== "active"
        ) {
          throw new SubmissionDenied("forbidden");
        }

        const rawApplication =
          await repository.findApplication(
            command.applicationId,
            actor.data,
            session,
          );

        if (rawApplication === null) {
          throw new SubmissionDenied("not_found");
        }

        const application =
          applicationSchema.parse(rawApplication);

        if (
          application.applicationId !== command.applicationId ||
          application.userId !== actor.data
        ) {
          throw new SubmissionDenied("not_found");
        }

        if (
          application.status !== "draft" &&
          application.status !== "needsInformation"
        ) {
          throw new SubmissionDenied("conflict");
        }

        if (
          application.updatedAt !== command.expectedUpdatedAt ||
          application.verificationSubjectRevision !==
            command.expectedSubjectRevision
        ) {
          throw new SubmissionDenied("conflict");
        }

        const rawSubject =
          await repository.findLatestSubject(
            application.applicationId,
            session,
          );

        if (rawSubject === null) {
          throw new SubmissionDenied("subject_stale");
        }

        const subject =
          sellerVerificationSubjectRecordSchema.parse(
            rawSubject,
          );

        if (
          subject.applicationId !== application.applicationId ||
          subject.applicationVersion !== application.applicationVersion ||
          subject.userId !== actor.data ||
          subject.subjectRevision !==
            application.verificationSubjectRevision ||
          subject.sourceIdentityRevision !==
            application.identityRevision ||
          subject.sellerType !== application.sellerType ||
          Date.parse(subject.sourceApplicationUpdatedAt) >
            Date.parse(application.updatedAt)
        ) {
          throw new SubmissionDenied("subject_stale");
        }

        const scope: EvidenceScope = {
          applicationId: application.applicationId,
          applicationVersion: application.applicationVersion,
          subjectRevision: subject.subjectRevision,
          policyId: command.expectedPolicyId,
          policyRevision: command.expectedPolicyRevision,
          requirementId: command.requirementId,
        };

        // The gate authorizes the intended exact scope.
        // Policy authority is independently resolved below.
        // Any gate writes must participate in this transaction.
        if (
          await authorizeSubmission(Object.freeze({
            ...scope,
            userId: actor.data,
            marketId: subject.marketId,
            sellerType: subject.sellerType,
            identityRevision: application.identityRevision,
            assetRecordId: command.assetRecordId,
            publicationSequence:
              command.expectedPublicationSequence,
          }), session) !== true
        ) {
          throw new SubmissionDenied(
            "authorization_denied",
          );
        }

        const resolved = await repository.resolvePolicy({
          marketId: subject.marketId,
          sellerType: subject.sellerType,
        }, validateGovernance, session);

        if (!resolved.ok) {
          throw new SubmissionDenied("policy_unavailable");
        }

        const effective =
          effectiveSchema.parse(resolved);

        if (
          effective.policy.marketId !== subject.marketId ||
          effective.policy.sellerType !== subject.sellerType ||
          effective.policy.policyId !== scope.policyId ||
          effective.policy.policyRevision !== scope.policyRevision ||
          effective.publicationSequence !==
            command.expectedPublicationSequence
        ) {
          throw new SubmissionDenied("conflict");
        }

        if (
          !effective.policy.requirements.some(
            item => item.requirementId === scope.requirementId,
          )
        ) {
          throw new SubmissionDenied(
            "requirement_unavailable",
          );
        }

        const rawLatest =
          await repository.findLatestEvidence(
            scope,
            session,
          );

        const latest = rawLatest === null
          ? null
          : sellerVerificationEvidenceRecordSchema.parse(
              rawLatest,
            );

        if (latest) {
          if (
            latest.userId !== actor.data ||
            latest.submittedBy !== actor.data ||
            (Object.keys(scope) as (keyof EvidenceScope)[])
              .some(key => latest[key] !== scope[key]) ||
            Date.parse(latest.submittedAt) >
              Date.parse(effective.evaluatedAt)
          ) {
            throw new Error("Invalid evidence history");
          }
        }

        if (
          (latest?.evidenceRevision ?? 0) !==
            command.expectedEvidenceRevision ||
          latest?.assetRecordId === command.assetRecordId
        ) {
          throw new SubmissionDenied("conflict");
        }

        if (
          Date.parse(effective.evaluatedAt) <
            Date.parse(subject.sourceApplicationUpdatedAt)
        ) {
          throw new Error("Invalid evidence chronology");
        }

        const next = revision.parse(
          command.expectedEvidenceRevision + 1,
        );

        const updatedAt = new Date(Math.max(
          Date.parse(effective.evaluatedAt),
          Date.parse(application.updatedAt) + 1,
        ));

        if (!Number.isFinite(updatedAt.getTime())) {
          throw new Error("Invalid concurrency token");
        }

        const record =
          sellerVerificationEvidenceRecordSchema.parse({
            ...scope,
            evidenceId: new Types.ObjectId().toHexString(),
            evidenceRevision: next,
            userId: actor.data,
            submittedBy: actor.data,
            assetRecordId: command.assetRecordId,
            submittedAt: effective.evaluatedAt,
          });

        await repository.contendMarket?.(subject, session);
        // Serialize against edits, subject changes and
        // competing evidence submissions on the parent.
        if (
          !await repository.advanceApplication(
            application,
            updatedAt,
            session,
          )
        ) {
          throw new SubmissionDenied("conflict");
        }

        await repository.appendEvidence(record, session);

        await repository.appendAudit(
          record,
          requestId,
          session,
        );

        return {
          ok: true,
          evidenceId: record.evidenceId,
          requirementId: record.requirementId,
          evidenceRevision: record.evidenceRevision,
          status: "pending",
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
      code: error instanceof SubmissionDenied
        ? error.code
        : duplicate ? "conflict" : "unavailable",
    };
  }
}

export function createEvidenceSubmissionRepository():
  EvidenceSubmissionRepository {
  const base = createSubjectRepository();

  return {
    connect: base.connect,
    runTransaction: base.runTransaction,
    findAccountStatus: base.findAccountStatus,
    findApplication: base.findApplication,
    findLatestSubject: base.findLatestSubject,
    contendMarket: advanceSellerApprovalFence,

    async resolvePolicy(
      scope,
      validateGovernance,
      session,
    ) {
      if (!session.inTransaction()) {
        throw new Error("Transaction required");
      }

      const policyRepository =
        createPublicationRepository();

      // Reuse the established resolver and its validation
      // without opening a separate transaction or session.
      return resolveEffectiveSellerVerificationPolicy(
        scope,
        {
          validateGovernance,

          repository: {
            ...policyRepository,

            async connect() {
              // Parent repository is already connected.
            },

            async runTransaction<T>(
              work: (active: ClientSession) => Promise<T>,
            ): Promise<T> {
              return work(session);
            },
          },
        },
      );
    },

    async findLatestEvidence(scope, session) {
      const row =
        await SellerVerificationEvidenceSubmission
          .findOne(scope)
          .sort({ evidenceRevision: -1 })
          .session(session);

      return row ? {
        evidenceId: row._id.toString(),
        applicationId: row.applicationId.toString(),
        applicationVersion: row.applicationVersion,
        subjectRevision: row.subjectRevision,
        policyId: row.policyId.toString(),
        policyRevision: row.policyRevision,
        requirementId: row.requirementId,
        evidenceRevision: row.evidenceRevision,
        userId: row.userId.toString(),
        assetRecordId: row.assetRecordId.toString(),
        submittedBy: row.submittedBy.toString(),
        submittedAt: row.submittedAt.toISOString(),
      } : null;
    },

    async advanceApplication(application, updatedAt, session) {
      const result = await SellerApplication.updateOne({
        _id: application.applicationId,
        userId: application.userId,
        applicationVersion: application.applicationVersion,
        identityRevision: application.identityRevision,
        verificationSubjectRevision:
          application.verificationSubjectRevision,
        sellerType: application.sellerType,
        status: application.status,
        updatedAt: new Date(application.updatedAt),
      }, {
        $set: { updatedAt },
      }, {
        session,
        timestamps: false,
        runValidators: true,
      });

      return result.matchedCount === 1 &&
        result.modifiedCount === 1;
    },

    async appendEvidence(record, session) {
      const { evidenceId, ...fields } = record;

      await SellerVerificationEvidenceSubmission.create(
        [{
          ...fields,
          _id: evidenceId,
          submittedAt: new Date(record.submittedAt),
        }],
        { session },
      );
    },

    async appendAudit(record, requestId, session) {
      await AuditEvent.create([{
        actorType: "user",
        actorUserId: record.submittedBy,
        action: "seller.verification.evidence_submitted",
        targetType: "seller_verification_evidence",
        targetId: record.evidenceId,
        scopeType: "seller_application",
        scopeId: record.applicationId,
        outcome: "success",
        requestId,
        changedFields: [
          "subjectRevision",
          "policyRevision",
          "requirementId",
          "evidenceRevision",
          "updatedAt",
        ],
      }], { session });
    },
  };
}
