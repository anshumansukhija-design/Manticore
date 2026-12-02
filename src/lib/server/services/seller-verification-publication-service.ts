import "server-only";

import { advanceSellerApprovalFence } from "./seller-approval-fence";

import { randomUUID } from "node:crypto";
import type { ClientSession } from "mongoose";
import { z } from "zod";

import {
  sellerVerificationPolicySchema,
  sellerVerificationPublicationSchema,
  sellerVerificationApprovalSchema,
  selectApprovedSellerVerificationRevision,
} from "../auth/seller-verification-policy";

import {
  canAccessPlatformRole,
} from "../auth/authorization-policy";

import {
  SellerVerificationPolicyRevision,
  SellerVerificationPolicyPublication,
  SellerVerificationPolicyApproval,
  SellerVerificationPolicyApprovalRevocation,
} from "../models/seller-verification-policy";

import { AuditEvent } from "../models/audit-event";

import {
  createPolicyManagementRepository,
  type PolicyManagementRepository,
} from "./seller-verification-policy-service";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);

const commonSchema = z.object({
  marketId: sellerVerificationPolicySchema.shape.marketId,
  sellerType: sellerVerificationPolicySchema.shape.sellerType,
  expectedSequence: z.number()
    .int().min(0).max(Number.MAX_SAFE_INTEGER - 1),
  reason: z.string().trim().min(8).max(500)
    .refine(value => Array.from(value).every(char =>
      char.charCodeAt(0) >= 32 &&
      char.charCodeAt(0) !== 127,
    )),
});

const commandSchema = z.discriminatedUnion("action", [
  commonSchema.extend({
    action: z.literal("publish"),
    revisionId: objectId,
    approvalRecordId: objectId,
  }).strict(),

  commonSchema.extend({
    action: z.literal("withdraw"),
  }).strict(),
]);

const identitySchema = z.object({
  policyId: objectId,
  marketId: commonSchema.shape.marketId,
  sellerType: commonSchema.shape.sellerType,
}).strict();

const candidateSchema = z.object({
  revisionId: objectId,
  policy: sellerVerificationPolicySchema,
  authorUserId: objectId,
  createdAt: z.string(),
}).strict();

type Publication = z.infer<
  typeof sellerVerificationPublicationSchema
>;

type Command = z.infer<typeof commandSchema>;

type Failure =
  | "invalid"
  | "unauthenticated"
  | "forbidden"
  | "authorization_required"
  | "conflict"
  | "approval_invalid"
  | "unavailable";

type Result =
  | {
      ok: true;
      publicationId: string;
      policyId: string;
      publicationSequence: number;
      action: "publish" | "withdraw";
    }
  | { ok: false; code: Failure };

class PublicationDenied extends Error {
  constructor(readonly code: Failure) {
    super(code);
  }
}

export type PublicationRepository = Pick<
  PolicyManagementRepository,
  "connect" |
  "runTransaction" |
  "findAccountStatus" |
  "listActiveGrants" |
  "findIdentity"
> & {
  findLatestPublication(
    policyId: string,
    session: ClientSession,
  ): Promise<unknown | null>;

  findCandidate(
    revisionId: string,
    session: ClientSession,
  ): Promise<unknown | null>;

  findApproval(
    approvalRecordId: string,
    session: ClientSession,
  ): Promise<unknown | null>;

  findRevocation(
    approvalRecordId: string,
    session: ClientSession,
  ): Promise<unknown | null>;

  appendPublication(
    record: Publication,
    session: ClientSession,
  ): Promise<unknown>;

  appendAudit(
    input: {
      publicationId: string;
      record: Publication;
      reason: string;
      requestId: string;
    },
    session: ClientSession,
  ): Promise<void>;
};

/**
 * Trusted server-side adapter only.
 *
 * Implementations must consume action-bound step-up evidence,
 * verify actual governance authority and establish transactional
 * ordering against account/grant/approval revocation.
 *
 * Never accept a client-supplied boolean as this authorization.
 * No production adapter is installed by this batch.
 */
type AuthorizationGate = (
  input: Readonly<{
    command: Command;
    record: Publication;
    requestId: string;
  }>,
  session: ClientSession,
) => Promise<boolean>;

async function resolveActor(): Promise<unknown> {
  const { auth } = await import("../../../auth");
  const session = await auth();

  return (
    session?.user as { id?: unknown } | undefined
  )?.id;
}

export async function changeSellerVerificationPublication(
  input: unknown,
  dependencies: {
    repository?: PublicationRepository;
    resolveUserId?: () => Promise<unknown>;
    authorizeInTransaction?: AuthorizationGate;
    now?: () => Date;
  } = {},
): Promise<Result> {
  const parsed = commandSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const authorize = dependencies.authorizeInTransaction;

  // Deliberately no production fallback or bypass.
  if (!authorize) {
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
      createPublicationRepository();

    const requestId = randomUUID();

    await repository.connect();

    return await repository.runTransaction<Result>(
      async session => {
        const accountStatus =
          await repository.findAccountStatus(
            actor.data, session,
          );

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
          throw new PublicationDenied("forbidden");
        }

        const rawIdentity =
          await repository.findIdentity(
            command.marketId,
            command.sellerType,
            session,
          );

        if (!rawIdentity) {
          throw new PublicationDenied("conflict");
        }

        const scope = identitySchema.parse(rawIdentity);

        if (
          scope.marketId !== command.marketId ||
          scope.sellerType !== command.sellerType
        ) {
          throw new Error("Invalid policy scope");
        }

        const rawLatest =
          await repository.findLatestPublication(
            scope.policyId, session,
          );

        const latest = rawLatest === null
          ? null
          : sellerVerificationPublicationSchema.parse(
              rawLatest,
            );

        const now = (dependencies.now ?? (() => new Date()))();

        const recordedAt = now.toISOString();

        if (latest && (
          latest.policyId !== scope.policyId ||
          latest.marketId !== scope.marketId ||
          latest.sellerType !== scope.sellerType ||
          Date.parse(latest.recordedAt) > now.getTime()
        )) {
          throw new Error("Invalid publication history");
        }

        if (
          (latest?.publicationSequence ?? 0) !==
          command.expectedSequence
        ) {
          throw new PublicationDenied("conflict");
        }

        let record: Publication;

        if (command.action === "withdraw") {
          if (!latest || latest.action !== "publish") {
            throw new PublicationDenied("conflict");
          }

          record = sellerVerificationPublicationSchema.parse({
            ...latest,
            action: "withdraw",
            actorUserId: actor.data,
            approvalRecordId: null,
            publicationSequence:
              command.expectedSequence + 1,
            recordedAt,
          });
        } else {
          const rawCandidate =
            await repository.findCandidate(
              command.revisionId, session,
            );

          const rawApproval =
            await repository.findApproval(
              command.approvalRecordId, session,
            );

          if (!rawCandidate || !rawApproval) {
            throw new PublicationDenied("approval_invalid");
          }

          const candidate =
            candidateSchema.parse(rawCandidate);

          const approval =
            sellerVerificationApprovalSchema.parse(
              rawApproval,
            );

          if (
            candidate.revisionId !== command.revisionId ||
            approval.approvalRecordId !==
              command.approvalRecordId
          ) {
            throw new PublicationDenied("approval_invalid");
          }

          if (
            latest?.action === "publish" &&
            latest.revisionId === command.revisionId &&
            latest.approvalRecordId ===
              command.approvalRecordId
          ) {
            throw new PublicationDenied("conflict");
          }

          record = sellerVerificationPublicationSchema.parse({
            ...scope,
            policyRevision:
              candidate.policy.policyRevision,
            revisionId: candidate.revisionId,
            publicationSequence:
              command.expectedSequence + 1,
            action: "publish",
            actorUserId: actor.data,
            approvalRecordId:
              command.approvalRecordId,
            recordedAt,
          });

          const revocation =
            await repository.findRevocation(
              command.approvalRecordId, session,
            );

          const selected =
            selectApprovedSellerVerificationRevision({
              scope,
              latestPublication: record,
              candidate: {
                revisionId: candidate.revisionId,
                policy: candidate.policy,
              },
              candidateAuthorUserId:
                candidate.authorUserId,
              candidateCreatedAt:
                candidate.createdAt,
              approval,
              revocation,
              evaluatedAt: recordedAt,
            });

          if (!selected.ok) {
            throw new PublicationDenied("approval_invalid");
          }
        }

        if (
          await authorize({
            command,
            record: { ...record },
            requestId,
          }, session) !== true
        ) {
          throw new PublicationDenied("forbidden");
        }

        const publicationId = objectId.parse(
          await repository.appendPublication(
            record, session,
          ),
        );

        await repository.appendAudit({
          publicationId,
          record,
          reason: command.reason,
          requestId,
        }, session);

        return {
          ok: true,
          publicationId,
          policyId: scope.policyId,
          publicationSequence:
            record.publicationSequence,
          action: record.action,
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
      code: error instanceof PublicationDenied
        ? error.code
        : duplicate
          ? "conflict"
          : "unavailable",
    };
  }
}

export function createPublicationRepository():
  PublicationRepository {
  const base = createPolicyManagementRepository();

  return {
    connect: base.connect,
    runTransaction: base.runTransaction,
    findAccountStatus: base.findAccountStatus,
    listActiveGrants: base.listActiveGrants,
    findIdentity: base.findIdentity,

    async findLatestPublication(policyId, session) {
      const row =
        await SellerVerificationPolicyPublication
          .findOne({ policyId })
          .sort({ publicationSequence: -1 })
          .session(session);

      return row ? {
        policyId: row.policyId.toString(),
        policyRevision: row.policyRevision,
        revisionId: row.revisionId.toString(),
        publicationSequence: row.publicationSequence,
        marketId: row.marketId,
        sellerType: row.sellerType,
        action: row.action,
        actorUserId: row.actorUserId.toString(),
        approvalRecordId:
          row.approvalRecordId?.toString() ?? null,
        recordedAt: row.recordedAt.toISOString(),
      } : null;
    },

    async findCandidate(revisionId, session) {
      const row =
        await SellerVerificationPolicyRevision
          .findById(revisionId).session(session);

      return row ? {
        revisionId: row._id.toString(),
        authorUserId: row.createdBy.toString(),
        createdAt: row.createdAt.toISOString(),
        policy: {
          policyId: row.policyId.toString(),
          policyRevision: row.policyRevision,
          marketId: row.marketId,
          sellerType: row.sellerType,
          requirements: Array.from(
            row.requirements as Array<{
              requirementId: string;
              requiresExpiry: boolean;
              maxAgeDays: number | null;
            }>,
            item => ({
              requirementId: item.requirementId,
              requiresExpiry: item.requiresExpiry,
              maxAgeDays: item.maxAgeDays,
            }),
          ),
        },
      } : null;
    },

    async findApproval(approvalRecordId, session) {
      const row =
        await SellerVerificationPolicyApproval
          .findById(approvalRecordId).session(session);

      return row ? {
        approvalRecordId: row._id.toString(),
        policyId: row.policyId.toString(),
        policyRevision: row.policyRevision,
        revisionId: row.revisionId.toString(),
        marketId: row.marketId,
        sellerType: row.sellerType,
        approvedBy: row.approvedBy.toString(),
        governanceDecisionId:
          row.governanceDecisionId.toString(),
        approvedAt: row.approvedAt.toISOString(),
        expiresAt: row.expiresAt.toISOString(),
      } : null;
    },

    async findRevocation(approvalRecordId, session) {
      const row =
        await SellerVerificationPolicyApprovalRevocation
          .findOne({ approvalRecordId })
          .session(session);

      return row ? {
        approvalRecordId:
          row.approvalRecordId.toString(),
        revokedBy: row.revokedBy.toString(),
        recordedAt: row.recordedAt.toISOString(),
        reasonCode: row.reasonCode,
      } : null;
    },

    async appendPublication(record, session) {
      await advanceSellerApprovalFence(record, session);
      const [row] =
        await SellerVerificationPolicyPublication.create(
          [{
            ...record,
            recordedAt: new Date(record.recordedAt),
          }],
          { session },
        );

      if (!row) {
        throw new Error("Publication insert failed");
      }

      return row._id.toString();
    },

    async appendAudit(input, session) {
      await AuditEvent.create([{
        actorType: "user",
        actorUserId: input.record.actorUserId,
        action: input.record.action === "publish"
          ? "seller.verification.policy_published"
          : "seller.verification.policy_withdrawn",
        targetType: "seller_verification_publication",
        targetId: input.publicationId,
        scopeType: "seller_verification_policy",
        scopeId: input.record.policyId,
        outcome: "success",
        reason: input.reason,
        requestId: input.requestId,
        changedFields: [
          "publicationSequence",
          "action",
          "revisionId",
          "approvalRecordId",
        ],
      }], { session });
    },
  };
}
