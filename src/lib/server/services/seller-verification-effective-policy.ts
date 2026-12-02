import "server-only";

import type { ClientSession } from "mongoose";
import { z } from "zod";

import {
  sellerVerificationPolicySchema,
  sellerVerificationPublicationSchema,
  sellerVerificationApprovalSchema,
  selectApprovedSellerVerificationRevision,
} from "../auth/seller-verification-policy";

import {
  createPublicationRepository,
  type PublicationRepository,
} from "./seller-verification-publication-service";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);

const scopeSchema = z.object({
  marketId: sellerVerificationPolicySchema.shape.marketId,
  sellerType: sellerVerificationPolicySchema.shape.sellerType,
}).strict();

const identitySchema = scopeSchema.extend({
  policyId: objectId,
}).strict();

const candidateSchema = z.object({
  revisionId: objectId,
  policy: sellerVerificationPolicySchema,
  authorUserId: objectId,
  createdAt: z.string(),
}).strict();

type Policy = z.infer<
  typeof sellerVerificationPolicySchema
>;

type Approval = z.infer<
  typeof sellerVerificationApprovalSchema
>;

type Publication = z.infer<
  typeof sellerVerificationPublicationSchema
>;

export type EffectivePolicyRepository = Pick<
  PublicationRepository,
  "connect" |
  "runTransaction" |
  "findIdentity" |
  "findLatestPublication" |
  "findCandidate" |
  "findApproval" |
  "findRevocation"
>;

type Failure =
  | "invalid"
  | "unpublished"
  | "withdrawn"
  | "approval_invalid"
  | "governance_required"
  | "governance_denied"
  | "unavailable";

export type EffectivePolicyResult =
  | {
      ok: true;
      policy: Policy;
      revisionId: string;
      publicationSequence: number;
      evaluatedAt: string;
    }
  | {
      ok: false;
      code: Failure;
    };

/**
 * Trusted server-side governance validation only.
 *
 * The adapter must independently establish that the
 * referenced governance decision is genuine, current,
 * applicable to the exact revision and approved market,
 * and not withdrawn or superseded.
 *
 * There is no production default.
 */
type GovernanceValidator = (
  evidence: Readonly<{
    approval: Readonly<Approval>;
    publication: Readonly<Publication>;
    evaluatedAt: string;
  }>,
  session: ClientSession,
) => Promise<boolean>;

/**
 * Internal point-in-time policy resolution.
 *
 * No caller authentication or seller approval authority
 * is established by this function.
 *
 * External callers must have their own authorization
 * and ownership checks. Sensitive mutations must use
 * fresh evidence and enforce concurrent revocation ordering.
 */
export async function resolveEffectiveSellerVerificationPolicy(
  input: unknown,
  dependencies: {
    repository?: EffectivePolicyRepository;
    validateGovernance?: GovernanceValidator;
    now?: () => Date;
  } = {},
): Promise<EffectivePolicyResult> {
  const parsed = scopeSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const validateGovernance =
    dependencies.validateGovernance;

  if (!validateGovernance) {
    return {
      ok: false,
      code: "governance_required",
    };
  }

  const requested = parsed.data;

  try {
    const repository =
      dependencies.repository ??
      createPublicationRepository();

    await repository.connect();

    return await repository.runTransaction<
      EffectivePolicyResult
    >(async session => {
      const rawIdentity =
        await repository.findIdentity(
          requested.marketId,
          requested.sellerType,
          session,
        );

      if (rawIdentity === null) {
        return { ok: false, code: "unpublished" };
      }

      const scope =
        identitySchema.parse(rawIdentity);

      if (
        scope.marketId !== requested.marketId ||
        scope.sellerType !== requested.sellerType
      ) {
        return {
          ok: false,
          code: "unavailable",
        };
      }

      const rawPublication =
        await repository.findLatestPublication(
          scope.policyId,
          session,
        );

      if (rawPublication === null) {
        return { ok: false, code: "unpublished" };
      }

      const publication =
        sellerVerificationPublicationSchema.parse(
          rawPublication,
        );

      const evaluatedAt = (
        dependencies.now?.() ?? new Date()
      ).toISOString();

      if (
        publication.policyId !== scope.policyId ||
        publication.marketId !== scope.marketId ||
        publication.sellerType !== scope.sellerType ||
        Date.parse(publication.recordedAt) >
          Date.parse(evaluatedAt)
      ) {
        return {
          ok: false,
          code: "unavailable",
        };
      }

      if (publication.action === "withdraw") {
        return { ok: false, code: "withdrawn" };
      }

      if (publication.approvalRecordId === null) {
        return {
          ok: false,
          code: "approval_invalid",
        };
      }

      // Retrieve the published revision, not the
      // newest candidate revision.
      const rawCandidate =
        await repository.findCandidate(
          publication.revisionId,
          session,
        );

      const rawApproval =
        await repository.findApproval(
          publication.approvalRecordId,
          session,
        );

      const revocation =
        await repository.findRevocation(
          publication.approvalRecordId,
          session,
        );

      if (
        rawCandidate === null ||
        rawApproval === null
      ) {
        return {
          ok: false,
          code: "approval_invalid",
        };
      }

      const candidate =
        candidateSchema.parse(rawCandidate);

      const approval =
        sellerVerificationApprovalSchema.parse(
          rawApproval,
        );

      const selection =
        selectApprovedSellerVerificationRevision({
          scope,
          latestPublication: publication,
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
          evaluatedAt,
        });

      if (!selection.ok) {
        return {
          ok: false,
          code: "approval_invalid",
        };
      }

      const authorized =
        await validateGovernance({
          approval: Object.freeze({ ...approval }),
          publication: Object.freeze({
            ...publication,
          }),
          evaluatedAt,
        }, session);

      if (authorized !== true) {
        return {
          ok: false,
          code: "governance_denied",
        };
      }

      // Recheck time-based validity after validation.
      // This remains a point-in-time snapshot.
      const finalTime = (
        dependencies.now?.() ?? new Date()
      ).toISOString();

      if (
        Date.parse(finalTime) <
          Date.parse(evaluatedAt) ||
        Date.parse(finalTime) >=
          Date.parse(approval.expiresAt)
      ) {
        return {
          ok: false,
          code: "approval_invalid",
        };
      }

      return {
        ok: true,
        policy: selection.policy,
        revisionId: selection.revisionId,
        publicationSequence:
          selection.publicationSequence,
        evaluatedAt: finalTime,
      };
    });
  } catch {
    return { ok: false, code: "unavailable" };
  }
}
