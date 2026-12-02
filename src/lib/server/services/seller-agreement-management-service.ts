import "server-only";

import { randomUUID } from "node:crypto";
import { Types, type ClientSession } from "mongoose";
import { z } from "zod";

import {
  sellerAgreementRevisionSchema,
  sellerAgreementPublicationSchema,
  type SellerAgreementRevisionRecord,
} from "../auth/seller-agreement-policy";

import {
  sellerVerificationPolicySchema,
} from "../auth/seller-verification-policy";

import {
  canAccessPlatformRole,
} from "../auth/authorization-policy";

import {
  SellerAgreementRevision,
} from "../models/seller-agreement";

import { AuditEvent } from "../models/audit-event";

import {
  createAgreementPublicationRepository,
  type AgreementPublicationRepository,
} from "./seller-agreement-publication-service";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);

const version = z.number()
  .int().positive().max(Number.MAX_SAFE_INTEGER);

const timestamp = z.string().refine(value => {
  try {
    return new Date(value).toISOString() === value;
  } catch {
    return false;
  }
});

const digest = z.string().regex(/^[a-f0-9]{64}$/);

const scopeSchema = z.object({
  marketId:
    sellerVerificationPolicySchema.shape.marketId,

  sellerType:
    sellerVerificationPolicySchema.shape.sellerType,
}).strict();

const createSchema = scopeSchema.extend({
  expectedVersion: z.number()
    .int().min(0).max(Number.MAX_SAFE_INTEGER - 1),

  language: z.string()
    .min(2).max(35)
    .regex(/^[a-z]{2,8}(?:-[a-zA-Z0-9]{1,8})*$/),

  agreementContentId: objectId,
  feeTermsContentId: objectId,
  effectiveFrom: timestamp,

  changeReason: z.string().trim().min(8).max(500)
    .refine(value => Array.from(value).every(char =>
      char.charCodeAt(0) >= 32 &&
      char.charCodeAt(0) !== 127,
    )),
}).strict();

const listSchema = scopeSchema.extend({
  beforeVersion: version.optional(),

  limit: z.number()
    .int().min(1).max(50)
    .default(20),
}).strict();

const contentAuthorizationSchema = z.object({
  agreementContentId: objectId,
  feeTermsContentId: objectId,
  agreementDigest: digest,
  feeTermsDigest: digest,
  validUntil: timestamp,
}).strict();

type Scope = z.infer<typeof scopeSchema>;
type Command = z.infer<typeof createSchema>;
type Agreement = SellerAgreementRevisionRecord;

type Failure =
  | "invalid"
  | "unauthenticated"
  | "forbidden"
  | "authorization_required"
  | "authorization_denied"
  | "conflict"
  | "unavailable";

type Result<T> =
  | ({ ok: true } & T)
  | { ok: false; code: Failure };

type AgreementSummary = Pick<
  Agreement,
  "agreementRevisionId" |
  "agreementVersion" |
  "marketId" |
  "sellerType" |
  "language" |
  "agreementDigest" |
  "feeTermsDigest" |
  "effectiveFrom" |
  "recordedAt"
>;

type PublicationSummary = {
  agreementRevisionId: string;
  agreementVersion: number;
  publicationSequence: number;
  action: "publish" | "withdraw";
  recordedAt: string;
};

export type AgreementManagementRepository = Pick<
  AgreementPublicationRepository,
  "connect" |
  "runTransaction" |
  "findAccountStatus" |
  "listActiveGrants" |
  "findLatestPublication" |
  "findCandidate"
> & {
  listRevisions(
    scope: Scope,
    beforeVersion: number | undefined,
    limit: number,
    session: ClientSession,
  ): Promise<unknown[]>;

  appendRevision(
    record: Agreement,
    session: ClientSession,
  ): Promise<void>;

  appendRevisionAudit(
    record: Agreement,
    reason: string,
    requestId: string,
    session: ClientSession,
  ): Promise<void>;
};

/**
 * Trusted internal adapter only.
 *
 * Verify actual immutable content records, compute or
 * independently validate their SHA-256 digests, enforce
 * market/entity scope, authoring permission, action-bound
 * step-up and concurrent authorization revocation ordering.
 *
 * No permissive production default exists.
 * The transaction callback must be safe to retry.
 */
type ContentAuthorization = (
  context: Readonly<{
    command: Readonly<Command>;
    actorUserId: string;
    proposedVersion: number;
    previous: Readonly<Agreement> | null;
    evaluatedAt: string;
    requestId: string;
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

async function requireAdmin(
  repository: AgreementManagementRepository,
  userId: string,
  session: ClientSession,
) {
  const accountStatus =
    await repository.findAccountStatus(
      userId, session,
    );

  const grants =
    await repository.listActiveGrants(
      userId, session,
    );

  if (!canAccessPlatformRole({
    accountStatus,
    userId,
    requiredRole: "admin",
    grants,
  })) {
    throw new Denied("forbidden");
  }
}

function parseScopedRevision(
  raw: unknown,
  scope: Scope,
  evaluatedAt: string,
): Agreement {
  const record =
    sellerAgreementRevisionSchema.parse(raw);

  if (
    record.marketId !== scope.marketId ||
    record.sellerType !== scope.sellerType ||
    Date.parse(record.recordedAt) >
      Date.parse(evaluatedAt)
  ) {
    throw new Error("Invalid agreement revision scope");
  }

  return record;
}

function project(
  record: Agreement,
): AgreementSummary {
  return {
    agreementRevisionId:
      record.agreementRevisionId,

    agreementVersion:
      record.agreementVersion,

    marketId: record.marketId,
    sellerType: record.sellerType,
    language: record.language,

    agreementDigest: record.agreementDigest,
    feeTermsDigest: record.feeTermsDigest,

    effectiveFrom: record.effectiveFrom,
    recordedAt: record.recordedAt,
  };
}

function failure(error: unknown): {
  ok: false;
  code: Failure;
} {
  const duplicate =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000;

  return {
    ok: false,

    code: error instanceof Denied
      ? error.code
      : duplicate
        ? "conflict"
        : "unavailable",
  };
}

/**
 * Append an immutable, unpublished candidate.
 *
 * Candidate creation cannot establish effective terms
 * or permission to sign an agreement.
 */
export async function createSellerAgreementRevision(
  input: unknown,
  dependencies: {
    repository?: AgreementManagementRepository;
    resolveUserId?: () => Promise<unknown>;
    authorizeContent?: ContentAuthorization;
    now?: () => Date;
  } = {},
): Promise<Result<{
  revision: AgreementSummary;
  status: "candidate";
}>> {
  const parsed = createSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const authorize = dependencies.authorizeContent;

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
      createAgreementManagementRepository();

    const clock =
      dependencies.now ?? (() => new Date());

    const requestId = randomUUID();

    await repository.connect();

    return await repository.runTransaction(
      async session => {
        await requireAdmin(
          repository, actor.data, session,
        );

        const evaluatedAt = clock().toISOString();

        const rows =
          await repository.listRevisions(
            scope,
            undefined,
            1,
            session,
          );

        if (
          !Array.isArray(rows) ||
          rows.length > 1
        ) {
          throw new Error("Invalid revision history");
        }

        const previous = rows.length === 1
          ? parseScopedRevision(
              rows[0], scope, evaluatedAt,
            )
          : null;

        if (
          (previous?.agreementVersion ?? 0) !==
            command.expectedVersion
        ) {
          throw new Denied("conflict");
        }

        if (
          Date.parse(command.effectiveFrom) <
            Date.parse(evaluatedAt)
        ) {
          throw new Denied("invalid");
        }

        const proposedVersion =
          version.parse(command.expectedVersion + 1);

        const authorized =
          contentAuthorizationSchema.safeParse(
            await authorize(Object.freeze({
              command: Object.freeze({ ...command }),
              actorUserId: actor.data,
              proposedVersion,

              previous: previous
                ? Object.freeze({ ...previous })
                : null,

              evaluatedAt,
              requestId,
            }), session),
          );

        const finalTime = clock().toISOString();

        if (
          !authorized.success ||
          authorized.data.agreementContentId !==
            command.agreementContentId ||
          authorized.data.feeTermsContentId !==
            command.feeTermsContentId ||
          Date.parse(finalTime) <
            Date.parse(evaluatedAt) ||
          Date.parse(authorized.data.validUntil) <=
            Date.parse(finalTime)
        ) {
          throw new Denied("authorization_denied");
        }

        const record =
          sellerAgreementRevisionSchema.parse({
            ...scope,

            agreementRevisionId:
              new Types.ObjectId().toHexString(),

            agreementVersion: proposedVersion,
            language: command.language,

            agreementContentId:
              authorized.data.agreementContentId,

            feeTermsContentId:
              authorized.data.feeTermsContentId,

            agreementDigest:
              authorized.data.agreementDigest,

            feeTermsDigest:
              authorized.data.feeTermsDigest,

            authorUserId: actor.data,

            recordedAt: evaluatedAt,
            effectiveFrom: command.effectiveFrom,
          });

        // Unique market/entity/version index prevents
        // simultaneous creation of the same version.
        await repository.appendRevision(
          record, session,
        );

        await repository.appendRevisionAudit(
          record,
          command.changeReason,
          requestId,
          session,
        );

        return {
          ok: true as const,
          revision: project(record),
          status: "candidate" as const,
        };
      },
    );
  } catch (error) {
    return failure(error);
  }
}

/**
 * Bounded administrator revision history.
 *
 * The publication pointer is historical metadata only.
 * Effective resolution requires independent governance
 * validation through the publication service.
 */
export async function listSellerAgreementRevisions(
  input: unknown,
  dependencies: {
    repository?: AgreementManagementRepository;
    resolveUserId?: () => Promise<unknown>;
    now?: () => Date;
  } = {},
): Promise<Result<{
  revisions: AgreementSummary[];
  nextBeforeVersion: number | null;
  latestPublication: PublicationSummary | null;
}>> {
  const parsed = listSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const {
    marketId,
    sellerType,
    beforeVersion,
    limit,
  } = parsed.data;

  const scope = { marketId, sellerType };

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
      createAgreementManagementRepository();

    await repository.connect();

    return await repository.runTransaction(
      async session => {
        await requireAdmin(
          repository, actor.data, session,
        );

        const evaluatedAt = (
          dependencies.now?.() ?? new Date()
        ).toISOString();

        const rows =
          await repository.listRevisions(
            scope,
            beforeVersion,
            limit + 1,
            session,
          );

        if (
          !Array.isArray(rows) ||
          rows.length > limit + 1
        ) {
          throw new Error("Invalid revision page");
        }

        const revisions = rows.map(raw =>
          parseScopedRevision(
            raw, scope, evaluatedAt,
          ),
        );

        const ids = new Set<string>();

        for (let i = 0; i < revisions.length; i++) {
          const row = revisions[i];

          const upper = i === 0
            ? beforeVersion
            : revisions[i - 1].agreementVersion;

          if (
            ids.has(row.agreementRevisionId) ||
            (upper !== undefined &&
              row.agreementVersion >= upper)
          ) {
            throw new Error("Invalid revision ordering");
          }

          ids.add(row.agreementRevisionId);
        }

        const rawPublication =
          await repository.findLatestPublication(
            scope, session,
          );

        let latestPublication:
          PublicationSummary | null = null;

        if (rawPublication !== null) {
          const publication =
            sellerAgreementPublicationSchema.parse(
              rawPublication,
            );

          if (
            publication.marketId !== marketId ||
            publication.sellerType !== sellerType ||
            Date.parse(publication.recordedAt) >
              Date.parse(evaluatedAt)
          ) {
            throw new Error("Invalid publication scope");
          }

          const candidate =
            parseScopedRevision(
              await repository.findCandidate(
                publication.agreementRevisionId,
                session,
              ),
              scope,
              evaluatedAt,
            );

          if (
            candidate.agreementRevisionId !==
              publication.agreementRevisionId ||
            candidate.agreementVersion !==
              publication.agreementVersion ||
            Date.parse(candidate.effectiveFrom) >
              Date.parse(publication.recordedAt)
          ) {
            throw new Error("Invalid publication linkage");
          }

          latestPublication = {
            agreementRevisionId:
              publication.agreementRevisionId,

            agreementVersion:
              publication.agreementVersion,

            publicationSequence:
              publication.publicationSequence,

            action: publication.action,
            recordedAt: publication.recordedAt,
          };
        }

        const page = revisions.slice(0, limit);

        return {
          ok: true as const,

          revisions: page.map(project),

          nextBeforeVersion:
            revisions.length > limit
              ? page[page.length - 1].agreementVersion
              : null,

          latestPublication,
        };
      },
    );
  } catch (error) {
    return failure(error);
  }
}

export function createAgreementManagementRepository():
  AgreementManagementRepository {
  const base =
    createAgreementPublicationRepository();

  return {
    connect: base.connect,
    runTransaction: base.runTransaction,
    findAccountStatus: base.findAccountStatus,
    listActiveGrants: base.listActiveGrants,
    findLatestPublication: base.findLatestPublication,
    findCandidate: base.findCandidate,

    async listRevisions(
      scope,
      beforeVersion,
      limit,
      session,
    ) {
      const filter = beforeVersion === undefined
        ? scope
        : {
            ...scope,
            agreementVersion: {
              $lt: beforeVersion,
            },
          };

      const rows =
        await SellerAgreementRevision
          .find(filter)
          .sort({ agreementVersion: -1 })
          .limit(limit)
          .session(session);

      return rows.map(row => ({
        agreementRevisionId:
          row._id.toString(),

        agreementVersion:
          row.agreementVersion,

        marketId: row.marketId,
        sellerType: row.sellerType,
        language: row.language,

        agreementDigest: row.agreementDigest,
        feeTermsDigest: row.feeTermsDigest,

        agreementContentId:
          row.agreementContentId.toString(),

        feeTermsContentId:
          row.feeTermsContentId.toString(),

        authorUserId:
          row.authorUserId.toString(),

        effectiveFrom:
          row.effectiveFrom.toISOString(),

        recordedAt:
          row.recordedAt.toISOString(),
      }));
    },

    async appendRevision(record, session) {
      const {
        agreementRevisionId,
        ...fields
      } = record;

      await SellerAgreementRevision.create([{
        ...fields,
        _id: agreementRevisionId,

        recordedAt:
          new Date(record.recordedAt),

        effectiveFrom:
          new Date(record.effectiveFrom),
      }], { session });
    },

    async appendRevisionAudit(
      record,
      reason,
      requestId,
      session,
    ) {
      await AuditEvent.create([{
        actorType: "user",
        actorUserId: record.authorUserId,

        action:
          "seller.agreement.revision_created",

        targetType:
          "seller_agreement_revision",

        targetId:
          record.agreementRevisionId,

        scopeType: "seller_agreement",

        scopeId:
          record.agreementRevisionId,

        outcome: "success",
        reason,
        requestId,

        changedFields: [
          "agreementVersion",
          "marketId",
          "sellerType",
          "language",
          "agreementDigest",
          "feeTermsDigest",
          "effectiveFrom",
        ],
      }], { session });
    },
  };
}
