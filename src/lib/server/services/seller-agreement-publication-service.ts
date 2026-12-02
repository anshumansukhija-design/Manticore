import "server-only";

import { advanceSellerApprovalFence } from "./seller-approval-fence";

import { randomUUID } from "node:crypto";
import { Types, type ClientSession } from "mongoose";
import { z } from "zod";

import {
  sellerAgreementRevisionSchema,
  sellerAgreementPublicationSchema,
  selectPublishedSellerAgreement,
  type SellerAgreementRevisionRecord,
  type SellerAgreementPublication as Publication,
} from "../auth/seller-agreement-policy";

import {
  sellerVerificationPolicySchema,
} from "../auth/seller-verification-policy";

import {
  canAccessPlatformRole,
} from "../auth/authorization-policy";

import {
  SellerAgreementRevision,
  SellerAgreementPublication,
} from "../models/seller-agreement";

import { AuditEvent } from "../models/audit-event";

import {
  createPolicyManagementRepository,
  type PolicyManagementRepository,
} from "./seller-verification-policy-service";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);

const timestamp = z.string().refine(value => {
  try {
    return new Date(value).toISOString() === value;
  } catch {
    return false;
  }
});

const scopeSchema = z.object({
  marketId:
    sellerVerificationPolicySchema.shape.marketId,

  sellerType:
    sellerVerificationPolicySchema.shape.sellerType,
}).strict();

const common = scopeSchema.extend({
  expectedSequence: z.number()
    .int().min(0).max(Number.MAX_SAFE_INTEGER - 1),

  governanceDecisionId: objectId,

  reason: z.string().trim().min(8).max(500)
    .refine(value => Array.from(value).every(char =>
      char.charCodeAt(0) >= 32 &&
      char.charCodeAt(0) !== 127,
    )),
});

const commandSchema = z.discriminatedUnion("action", [
  common.extend({
    action: z.literal("publish"),
    agreementRevisionId: objectId,
  }).strict(),

  common.extend({
    action: z.literal("withdraw"),
  }).strict(),
]);

// A bounded, trusted authorization attestation.
// This is not an arbitrary client-provided boolean.
const authorizationSchema = z.object({
  validUntil: timestamp,
}).strict();

type Scope = z.infer<typeof scopeSchema>;
type Command = z.infer<typeof commandSchema>;
type Agreement = SellerAgreementRevisionRecord;

type Failure =
  | "invalid"
  | "unauthenticated"
  | "forbidden"
  | "authorization_required"
  | "authorization_denied"
  | "conflict"
  | "not_found"
  | "not_effective"
  | "unpublished"
  | "withdrawn"
  | "unavailable";

type Result<T> =
  | ({ ok: true } & T)
  | { ok: false; code: Failure };

export type AgreementPublicationRepository = Pick<
  PolicyManagementRepository,
  "connect" |
  "runTransaction" |
  "findAccountStatus" |
  "listActiveGrants"
> & {
  findLatestPublication(
    scope: Scope,
    session: ClientSession,
  ): Promise<unknown | null>;

  findCandidate(
    revisionId: string,
    session: ClientSession,
  ): Promise<unknown | null>;

  appendPublication(
    record: Publication,
    session: ClientSession,
  ): Promise<void>;

  appendAudit(
    record: Publication,
    reason: string,
    requestId: string,
    session: ClientSession,
  ): Promise<void>;
};

/**
 * Mandatory trusted mutation adapter.
 *
 * Validate actual legal/commercial governance,
 * approved market and entity scope, content identity,
 * required notice and applicable effective date,
 * separation of duties, action-bound step-up and
 * concurrent revocation ordering.
 *
 * No production default exists.
 * Transaction callbacks must be safe to retry.
 */
type ChangeAuthorization = (
  context: Readonly<{
    command: Readonly<Command>;
    agreement: Readonly<Agreement>;
    previous: Readonly<Publication> | null;
    publication: Readonly<Publication>;
    requestId: string;
  }>,
  session: ClientSession,
) => Promise<unknown>;

/**
 * Independently validate that publication governance
 * remains current, applicable and not revoked.
 * Verify actual content integrity.
 *
 * validUntil is an authorization validation horizon,
 * not a commercial contract expiry date.
 */
type GovernanceValidator = (
  context: Readonly<{
    agreement: Readonly<Agreement>;
    publication: Readonly<Publication>;
    evaluatedAt: string;
  }>,
  session: ClientSession,
) => Promise<unknown>;

class Denied extends Error {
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

function validateScope(
  record: Scope,
  requested: Scope,
) {
  if (
    record.marketId !== requested.marketId ||
    record.sellerType !== requested.sellerType
  ) {
    throw new Error("Agreement scope mismatch");
  }
}

function checkAttestation(
  value: unknown,
  initialTime: string,
  finalTime: string,
) {
  const parsed =
    authorizationSchema.safeParse(value);

  if (
    !parsed.success ||
    Date.parse(finalTime) < Date.parse(initialTime) ||
    Date.parse(parsed.data.validUntil) <=
      Date.parse(finalTime)
  ) {
    throw new Denied("authorization_denied");
  }
}

function parseLatest(
  input: unknown,
  scope: Scope,
  evaluatedAt: string,
): Publication {
  const record =
    sellerAgreementPublicationSchema.parse(input);

  validateScope(record, scope);

  if (
    Date.parse(record.recordedAt) >
      Date.parse(evaluatedAt)
  ) {
    throw new Error("Future publication record");
  }

  return record;
}

function parseCandidate(
  input: unknown,
  revisionId: string,
  scope: Scope,
): Agreement {
  const agreement =
    sellerAgreementRevisionSchema.parse(input);

  validateScope(agreement, scope);

  if (agreement.agreementRevisionId !== revisionId) {
    throw new Error("Agreement reference mismatch");
  }

  return agreement;
}

export async function changeSellerAgreementPublication(
  input: unknown,
  dependencies: {
    repository?: AgreementPublicationRepository;
    resolveUserId?: () => Promise<unknown>;
    authorizeChange?: ChangeAuthorization;
    now?: () => Date;
  } = {},
): Promise<Result<{
  publicationId: string;
  publicationSequence: number;
  agreementRevisionId: string;
  agreementVersion: number;
  action: Publication["action"];
}>> {
  const parsed = commandSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const authorize = dependencies.authorizeChange;

  if (!authorize) {
    return {
      ok: false,
      code: "authorization_required",
    };
  }

  const command = parsed.data;

  const scope = {
    marketId: command.marketId,
    sellerType: command.sellerType,
  };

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
      createAgreementPublicationRepository();

    const clock =
      dependencies.now ?? (() => new Date());

    const requestId = randomUUID();

    await repository.connect();

    return await repository.runTransaction(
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
          throw new Denied("forbidden");
        }

        const evaluatedAt = clock().toISOString();

        const rawLatest =
          await repository.findLatestPublication(
            scope, session,
          );

        const latest = rawLatest === null
          ? null
          : parseLatest(
              rawLatest, scope, evaluatedAt,
            );

        if (
          (latest?.publicationSequence ?? 0) !==
            command.expectedSequence
        ) {
          throw new Denied("conflict");
        }

        let previousAgreement: Agreement | null = null;

        if (latest) {
          const raw =
            await repository.findCandidate(
              latest.agreementRevisionId, session,
            );

          previousAgreement = parseCandidate(
            raw,
            latest.agreementRevisionId,
            scope,
          );

          if (
            previousAgreement.agreementVersion !==
              latest.agreementVersion ||
            Date.parse(previousAgreement.effectiveFrom) >
              Date.parse(latest.recordedAt)
          ) {
            throw new Error("Invalid publication history");
          }
        }

        let agreement: Agreement;

        if (command.action === "withdraw") {
          if (
            !latest ||
            latest.action !== "publish" ||
            !previousAgreement
          ) {
            throw new Denied("conflict");
          }

          agreement = previousAgreement;
        } else {
          const raw =
            await repository.findCandidate(
              command.agreementRevisionId,
              session,
            );

          if (raw === null) {
            throw new Denied("not_found");
          }

          agreement = parseCandidate(
            raw,
            command.agreementRevisionId,
            scope,
          );

          // Conservative separation of duties.
          if (agreement.authorUserId === actor.data) {
            throw new Denied("forbidden");
          }

          if (
            agreement.agreementVersion <=
              (latest?.agreementVersion ?? 0)
          ) {
            throw new Denied("conflict");
          }

          if (
            Date.parse(agreement.effectiveFrom) >
              Date.parse(evaluatedAt)
          ) {
            throw new Denied("not_effective");
          }
        }

        const publication =
          sellerAgreementPublicationSchema.parse({
            ...scope,
            publicationId:
              new Types.ObjectId().toHexString(),

            agreementRevisionId:
              agreement.agreementRevisionId,

            agreementVersion:
              agreement.agreementVersion,

            publicationSequence:
              command.expectedSequence + 1,

            action: command.action,
            actorUserId: actor.data,

            governanceDecisionId:
              command.governanceDecisionId,

            recordedAt: evaluatedAt,
          });

        const attestation =
          await authorize(Object.freeze({
            command: Object.freeze({ ...command }),
            agreement: Object.freeze({ ...agreement }),

            previous: latest
              ? Object.freeze({ ...latest })
              : null,

            publication:
              Object.freeze({ ...publication }),

            requestId,
          }), session);

        checkAttestation(
          attestation,
          evaluatedAt,
          clock().toISOString(),
        );

        // No fallback to older versions.
        // Unique sequence resolves competing writers.
        await repository.appendPublication(
          publication, session,
        );

        await repository.appendAudit(
          publication,
          command.reason,
          requestId,
          session,
        );

        return {
          ok: true as const,

          publicationId:
            publication.publicationId,

          publicationSequence:
            publication.publicationSequence,

          agreementRevisionId:
            publication.agreementRevisionId,

          agreementVersion:
            publication.agreementVersion,

          action: publication.action,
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
      code: error instanceof Denied
        ? error.code
        : duplicate ? "conflict" : "unavailable",
    };
  }
}

/**
 * Internal point-in-time resolution.
 *
 * No caller authentication, signing permission or
 * seller approval is established here.
 */
export async function resolveEffectiveSellerAgreement(
  input: unknown,
  dependencies: {
    repository?: AgreementPublicationRepository;
    validateGovernance?: GovernanceValidator;
    now?: () => Date;
  } = {},
): Promise<Result<{
  agreement: Agreement;
  publicationSequence: number;
  evaluatedAt: string;
}>> {
  const parsed = scopeSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const validate = dependencies.validateGovernance;

  if (!validate) {
    return {
      ok: false,
      code: "authorization_required",
    };
  }

  const scope = parsed.data;

  try {
    const repository =
      dependencies.repository ??
      createAgreementPublicationRepository();

    const clock =
      dependencies.now ?? (() => new Date());

    await repository.connect();

    return await repository.runTransaction(
      async session => {
        const raw =
          await repository.findLatestPublication(
            scope, session,
          );

        const evaluatedAt = clock().toISOString();

        if (raw === null) {
          throw new Denied("unpublished");
        }

        const publication =
          parseLatest(raw, scope, evaluatedAt);

        if (publication.action === "withdraw") {
          throw new Denied("withdrawn");
        }

        const candidate =
          await repository.findCandidate(
            publication.agreementRevisionId,
            session,
          );

        const selected =
          selectPublishedSellerAgreement({
            scope,
            latestPublication: publication,
            candidate,
            evaluatedAt,
          });

        if (!selected.ok) {
          throw new Denied(
            selected.code === "not_effective"
              ? "not_effective"
              : "unavailable",
          );
        }

        const attestation =
          await validate(Object.freeze({
            agreement:
              Object.freeze({ ...selected.agreement }),

            publication:
              Object.freeze({ ...publication }),

            evaluatedAt,
          }), session);

        const finalTime = clock().toISOString();

        checkAttestation(
          attestation,
          evaluatedAt,
          finalTime,
        );

        return {
          ok: true as const,
          agreement: selected.agreement,
          publicationSequence:
            publication.publicationSequence,
          evaluatedAt: finalTime,
        };
      },
    );
  } catch (error) {
    return {
      ok: false,
      code: error instanceof Denied
        ? error.code
        : "unavailable",
    };
  }
}

export function createAgreementPublicationRepository():
  AgreementPublicationRepository {
  const base =
    createPolicyManagementRepository();

  return {
    connect: base.connect,
    runTransaction: base.runTransaction,
    findAccountStatus: base.findAccountStatus,
    listActiveGrants: base.listActiveGrants,

    async findLatestPublication(scope, session) {
      const row =
        await SellerAgreementPublication
          .findOne(scope)
          .sort({ publicationSequence: -1 })
          .session(session);

      return row ? {
        publicationId: row._id.toString(),
        marketId: row.marketId,
        sellerType: row.sellerType,

        agreementRevisionId:
          row.agreementRevisionId.toString(),

        agreementVersion: row.agreementVersion,
        publicationSequence: row.publicationSequence,

        action: row.action,
        actorUserId: row.actorUserId.toString(),

        governanceDecisionId:
          row.governanceDecisionId.toString(),

        recordedAt: row.recordedAt.toISOString(),
      } : null;
    },

    async findCandidate(revisionId, session) {
      const row =
        await SellerAgreementRevision
          .findById(revisionId)
          .session(session);

      return row ? {
        agreementRevisionId: row._id.toString(),
        agreementVersion: row.agreementVersion,

        marketId: row.marketId,
        sellerType: row.sellerType,
        language: row.language,

        agreementDigest: row.agreementDigest,
        feeTermsDigest: row.feeTermsDigest,

        agreementContentId:
          row.agreementContentId.toString(),

        feeTermsContentId:
          row.feeTermsContentId.toString(),

        authorUserId: row.authorUserId.toString(),
        effectiveFrom: row.effectiveFrom.toISOString(),
        recordedAt: row.recordedAt.toISOString(),
      } : null;
    },

    async appendPublication(record, session) {
      await advanceSellerApprovalFence(record, session);
      const { publicationId, ...fields } = record;

      await SellerAgreementPublication.create([{
        ...fields,
        _id: publicationId,
        recordedAt: new Date(record.recordedAt),
      }], { session });
    },

    async appendAudit(
      record,
      reason,
      requestId,
      session,
    ) {
      await AuditEvent.create([{
        actorType: "user",
        actorUserId: record.actorUserId,

        action: record.action === "publish"
          ? "seller.agreement.published"
          : "seller.agreement.withdrawn",

        targetType: "seller_agreement_publication",
        targetId: record.publicationId,
        scopeType: "seller_agreement",
        scopeId: record.agreementRevisionId,

        outcome: "success",
        reason,
        requestId,

        changedFields: [
          "publicationSequence",
          "agreementRevisionId",
          "agreementVersion",
          "governanceDecisionId",
          "action",
        ],
      }], { session });
    },
  };
}
