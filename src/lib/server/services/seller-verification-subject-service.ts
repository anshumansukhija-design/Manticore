import "server-only";

import { randomUUID } from "node:crypto";
import type { ClientSession } from "mongoose";
import { z } from "zod";

import { SellerApplication } from "../models/seller-application";
import { AuditEvent } from "../models/audit-event";

import {
  SellerVerificationSubjectRevision,
  sellerVerificationSubjectRecordSchema,
  projectSellerVerificationSubject,
  type SellerVerificationSubject,
} from "../models/seller-verification-subject";

import {
  sellerVerificationPolicySchema,
} from "../auth/seller-verification-policy";

import {
  createSellerApplicationServiceRepository,
  type SellerApplicationServiceRepository,
} from "./seller-application-service";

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
  marketId: sellerVerificationPolicySchema.shape.marketId,
  expectedSubjectRevision: sequence,
  expectedUpdatedAt: timestamp,
}).strict();

const applicationSchema = z.object({
  applicationId: objectId,
  userId: objectId,
  applicationVersion: revision,
  identityRevision: revision,
  verificationSubjectRevision: sequence,
  sellerType: sellerVerificationPolicySchema.shape.sellerType,
  status: z.enum([
    "draft",
    "submitted",
    "underReview",
    "needsInformation",
    "approved",
    "rejected",
    "withdrawn",
  ]),
  updatedAt: timestamp,
}).strict();

type Application = z.infer<typeof applicationSchema>;

type SubjectRecord = z.infer<
  typeof sellerVerificationSubjectRecordSchema
>;

type Failure =
  | "invalid"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "market_authorization_required"
  | "market_denied"
  | "unavailable";

type Result =
  | {
      ok: true;
      subject: SellerVerificationSubject;
      disposition: "created" | "reused";
    }
  | { ok: false; code: Failure };

class SubjectDenied extends Error {
  constructor(readonly code: Failure) {
    super(code);
  }
}

export type SubjectRepository = Pick<
  SellerApplicationServiceRepository,
  "connect" | "runTransaction" | "findAccountStatus"
> & {
  findApplication(
    applicationId: string,
    userId: string,
    session: ClientSession,
  ): Promise<unknown | null>;

  findLatestSubject(
    applicationId: string,
    session: ClientSession,
  ): Promise<unknown | null>;

  advanceSubjectPointer(
    application: Application,
    nextRevision: number,
    session: ClientSession,
  ): Promise<boolean>;

  appendSubject(
    subject: SubjectRecord,
    session: ClientSession,
  ): Promise<unknown>;

  appendAudit(
    subjectId: string,
    subject: SubjectRecord,
    requestId: string,
    session: ClientSession,
  ): Promise<void>;
};

type MarketAuthorization = (
  input: Readonly<{
    applicationId: string;
    userId: string;
    marketId: string;
    sellerType: Application["sellerType"];
    identityRevision: number;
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

/**
 * Internal subject creation/reuse, not seller approval.
 *
 * Market authorization must come from trusted server
 * decisions. No production default is installed.
 *
 * Creation writes the application document to order
 * against simultaneous application changes.
 *
 * Reuse is a point-in-time read. Later evidence writes
 * must revalidate and serialize against the current
 * identity/subject revisions.
 */
export async function ensureSellerVerificationSubject(
  input: unknown,
  dependencies: {
    repository?: SubjectRepository;
    resolveUserId?: () => Promise<unknown>;
    authorizeMarket?: MarketAuthorization;
  } = {},
): Promise<Result> {
  const parsed = commandSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const authorizeMarket = dependencies.authorizeMarket;

  if (!authorizeMarket) {
    return {
      ok: false,
      code: "market_authorization_required",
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
      createSubjectRepository();

    const requestId = randomUUID();

    await repository.connect();

    return await repository.runTransaction<Result>(
      async session => {
        if (
          await repository.findAccountStatus(
            actor.data, session,
          ) !== "active"
        ) {
          throw new SubjectDenied("forbidden");
        }

        const raw = await repository.findApplication(
          command.applicationId,
          actor.data,
          session,
        );

        if (raw === null) {
          throw new SubjectDenied("not_found");
        }

        const application = applicationSchema.parse(raw);

        if (
          application.userId !== actor.data ||
          application.applicationId !== command.applicationId
        ) {
          throw new SubjectDenied("not_found");
        }

        if (
          application.status !== "draft" &&
          application.status !== "needsInformation"
        ) {
          throw new SubjectDenied("conflict");
        }

        if (
          application.updatedAt !== command.expectedUpdatedAt ||
          application.verificationSubjectRevision !==
            command.expectedSubjectRevision
        ) {
          throw new SubjectDenied("conflict");
        }

        if (
          await authorizeMarket(Object.freeze({
            applicationId: application.applicationId,
            userId: actor.data,
            marketId: command.marketId,
            sellerType: application.sellerType,
            identityRevision: application.identityRevision,
          }), session) !== true
        ) {
          throw new SubjectDenied("market_denied");
        }

        const rawLatest = await repository.findLatestSubject(
          application.applicationId,
          session,
        );

        const latest = rawLatest === null
          ? null
          : sellerVerificationSubjectRecordSchema.parse(
              rawLatest,
            );

        if (
          (latest?.subjectRevision ?? 0) !==
            application.verificationSubjectRevision
        ) {
          throw new Error("Invalid subject pointer");
        }

        if (latest) {
          if (
            latest.applicationId !== application.applicationId ||
            latest.applicationVersion !== application.applicationVersion ||
            latest.userId !== actor.data ||
            latest.sourceIdentityRevision >
              application.identityRevision ||
            Date.parse(latest.sourceApplicationUpdatedAt) >
              Date.parse(application.updatedAt)
          ) {
            throw new Error("Invalid subject provenance");
          }

          if (
            latest.sourceIdentityRevision ===
              application.identityRevision &&
            latest.sellerType !== application.sellerType
          ) {
            throw new Error("Inconsistent identity revision");
          }

          if (
            latest.sourceIdentityRevision ===
              application.identityRevision &&
            latest.marketId === command.marketId
          ) {
            const subject =
              projectSellerVerificationSubject(latest);

            if (!subject) {
              throw new Error("Invalid subject");
            }

            return {
              ok: true,
              subject,
              disposition: "reused",
            };
          }
        }

        const next = revision.parse(
          application.verificationSubjectRevision + 1,
        );

        const record =
          sellerVerificationSubjectRecordSchema.parse({
            applicationId: application.applicationId,
            applicationVersion: application.applicationVersion,
            subjectRevision: next,
            marketId: command.marketId,
            sellerType: application.sellerType,
            userId: actor.data,
            createdBy: actor.data,
            sourceIdentityRevision:
              application.identityRevision,
            sourceApplicationUpdatedAt:
              application.updatedAt,
          });

        if (
          !await repository.advanceSubjectPointer(
            application, next, session,
          )
        ) {
          throw new SubjectDenied("conflict");
        }

        const subjectId = objectId.parse(
          await repository.appendSubject(record, session),
        );

        await repository.appendAudit(
          subjectId,
          record,
          requestId,
          session,
        );

        const subject =
          projectSellerVerificationSubject(record);

        if (!subject) {
          throw new Error("Invalid inserted subject");
        }

        return {
          ok: true,
          subject,
          disposition: "created",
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
      code: error instanceof SubjectDenied
        ? error.code
        : duplicate ? "conflict" : "unavailable",
    };
  }
}

export function createSubjectRepository():
  SubjectRepository {
  const base =
    createSellerApplicationServiceRepository();

  return {
    connect: base.connect,
    runTransaction: base.runTransaction,
    findAccountStatus: base.findAccountStatus,

    async findApplication(applicationId, userId, session) {
      const app = await SellerApplication.findOne({
        _id: applicationId,
        userId,
      }).session(session);

      return app ? {
        applicationId: app._id.toString(),
        userId: app.userId.toString(),
        applicationVersion: app.applicationVersion,
        identityRevision: app.identityRevision,
        verificationSubjectRevision:
          app.verificationSubjectRevision,
        sellerType: app.sellerType,
        status: app.status,
        updatedAt: app.updatedAt.toISOString(),
      } : null;
    },

    async findLatestSubject(applicationId, session) {
      const row = await SellerVerificationSubjectRevision
        .findOne({ applicationId })
        .sort({ subjectRevision: -1 })
        .session(session);

      return row ? {
        applicationId: row.applicationId.toString(),
        applicationVersion: row.applicationVersion,
        subjectRevision: row.subjectRevision,
        marketId: row.marketId,
        sellerType: row.sellerType,
        userId: row.userId.toString(),
        createdBy: row.createdBy.toString(),
        sourceIdentityRevision:
          row.sourceIdentityRevision,
        sourceApplicationUpdatedAt:
          row.sourceApplicationUpdatedAt.toISOString(),
      } : null;
    },

    async advanceSubjectPointer(application, next, session) {
      const result = await SellerApplication.updateOne({
        _id: application.applicationId,
        userId: application.userId,
        applicationVersion: application.applicationVersion,
        sellerType: application.sellerType,
        status: application.status,
        updatedAt: new Date(application.updatedAt),

        $and: [
          application.identityRevision === 1
            ? {
                $or: [
                  { identityRevision: 1 },
                  { identityRevision: { $exists: false } },
                ],
              }
            : { identityRevision: application.identityRevision },

          application.verificationSubjectRevision === 0
            ? {
                $or: [
                  { verificationSubjectRevision: 0 },
                  {
                    verificationSubjectRevision: {
                      $exists: false,
                    },
                  },
                ],
              }
            : {
                verificationSubjectRevision:
                  application.verificationSubjectRevision,
              },
        ],
      }, {
        $set: {
          identityRevision: application.identityRevision,
          verificationSubjectRevision: next,
        },
      }, {
        session,
        timestamps: false,
        runValidators: true,
      });

      return result.matchedCount === 1 &&
        result.modifiedCount === 1;
    },

    async appendSubject(subject, session) {
      const [row] =
        await SellerVerificationSubjectRevision.create(
          [{
            ...subject,
            sourceApplicationUpdatedAt: new Date(
              subject.sourceApplicationUpdatedAt,
            ),
          }],
          { session },
        );

      if (!row) {
        throw new Error("Subject insert failed");
      }

      return row._id.toString();
    },

    async appendAudit(subjectId, subject, requestId, session) {
      await AuditEvent.create([{
        actorType: "user",
        actorUserId: subject.createdBy,
        action: "seller.verification.subject_revision_created",
        targetType: "seller_verification_subject",
        targetId: subjectId,
        scopeType: "seller_application",
        scopeId: subject.applicationId,
        outcome: "success",
        requestId,
        changedFields: [
          "verificationSubjectRevision",
          "sourceIdentityRevision",
          "marketId",
          "sellerType",
        ],
      }], { session });
    },
  };
}
