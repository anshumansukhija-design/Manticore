import "server-only";

import { randomUUID } from "node:crypto";
import { type ClientSession } from "mongoose";
import { z } from "zod";

import {
  sellerVerificationPolicySchema,
} from "../auth/seller-verification-policy";

import {
  canAccessPlatformRole,
  type TrustedAccessGrant,
} from "../auth/authorization-policy";

import {
  SellerVerificationPolicyIdentity,
  SellerVerificationPolicyRevision,
} from "../models/seller-verification-policy";

import { AuditEvent } from "../models/audit-event";

import {
  createSellerReviewStartRepository,
} from "./seller-application-service";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);

const commandSchema =
  sellerVerificationPolicySchema.omit({
    policyId: true,
    policyRevision: true,
  }).extend({
    expectedRevision: z.number()
      .int()
      .min(0)
      .max(Number.MAX_SAFE_INTEGER - 1),

    changeReason: z.string()
      .trim()
      .min(8)
      .max(500)
      .refine(value =>
        Array.from(value).every(char =>
          char.charCodeAt(0) >= 32 &&
          char.charCodeAt(0) !== 127,
        ),
      ),
  }).strict();

const identitySchema = z.object({
  policyId: objectId,
  marketId: commandSchema.shape.marketId,
  sellerType: commandSchema.shape.sellerType,
}).strict();

type Command = z.infer<typeof commandSchema>;
type Identity = z.infer<typeof identitySchema>;

type Policy = z.infer<
  typeof sellerVerificationPolicySchema
>;

type Failure =
  | "invalid"
  | "unauthenticated"
  | "forbidden"
  | "conflict"
  | "unavailable";

export type PolicyManagementResult =
  | {
      ok: true;
      policyId: string;
      revisionId: string;
      policyRevision: number;
      status: "candidate";
    }
  | {
      ok: false;
      code: Failure;
    };

class PolicyDenied extends Error {
  constructor(readonly code: Failure) {
    super(code);
  }
}

export interface PolicyManagementRepository {
  connect(): Promise<void>;

  runTransaction<T>(
    work: (session: ClientSession) => Promise<T>,
  ): Promise<T>;

  findAccountStatus(
    userId: string,
    session: ClientSession,
  ): Promise<string | null>;

  listActiveGrants(
    userId: string,
    session: ClientSession,
  ): Promise<TrustedAccessGrant[]>;

  findIdentity(
    marketId: string,
    sellerType: Command["sellerType"],
    session: ClientSession,
  ): Promise<unknown | null>;

  createIdentity(
    input: {
      marketId: string;
      sellerType: Command["sellerType"];
      userId: string;
    },
    session: ClientSession,
  ): Promise<unknown>;

  findLatestRevision(
    policyId: string,
    session: ClientSession,
  ): Promise<unknown | null>;

  appendRevision(
    input: Policy & {
      userId: string;
      changeReason: string;
    },
    session: ClientSession,
  ): Promise<unknown>;

  appendAudit(
    input: {
      policyId: string;
      revisionId: string;
      userId: string;
      changeReason: string;
      requestId: string;
    },
    session: ClientSession,
  ): Promise<void>;
}

async function resolveUserId(): Promise<unknown> {
  const { auth } = await import("../../../auth");

  const session = await auth();

  return (
    session?.user as { id?: unknown } | undefined
  )?.id;
}

function validateIdentity(
  raw: unknown,
  command: Command,
): Identity {
  const identity = identitySchema.parse(raw);

  if (
    identity.marketId !== command.marketId ||
    identity.sellerType !== command.sellerType
  ) {
    throw new Error("Policy identity scope mismatch");
  }

  return identity;
}

function isDuplicateKey(error: unknown): boolean {
  return typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000;
}

/**
 * Internal candidate policy management only.
 * Does not authorize policy publication or seller approval.
 */
export async function appendSellerVerificationPolicyRevision(
  input: unknown,
  dependencies: {
    repository?: PolicyManagementRepository;
    resolveUserId?: () => Promise<unknown>;
  } = {},
): Promise<PolicyManagementResult> {
  const parsed = commandSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const command = parsed.data;

  try {
    const actor = objectId.safeParse(
      await (
        dependencies.resolveUserId ?? resolveUserId
      )(),
    );

    if (!actor.success) {
      return {
        ok: false,
        code: "unauthenticated",
      };
    }

    const userId = actor.data;

    const repository =
      dependencies.repository ??
      createPolicyManagementRepository();

    const requestId = randomUUID();

    await repository.connect();

    return await repository.runTransaction<
      PolicyManagementResult
    >(async session => {
      const accountStatus =
        await repository.findAccountStatus(
          userId,
          session,
        );

      if (accountStatus !== "active") {
        throw new PolicyDenied("forbidden");
      }

      const grants =
        await repository.listActiveGrants(
          userId,
          session,
        );

      if (!canAccessPlatformRole({
        accountStatus,
        userId,
        requiredRole: "admin",
        grants,
      })) {
        throw new PolicyDenied("forbidden");
      }

      const rawIdentity =
        await repository.findIdentity(
          command.marketId,
          command.sellerType,
          session,
        );

      let identity: Identity;

      if (rawIdentity === null) {
        if (command.expectedRevision !== 0) {
          throw new PolicyDenied("conflict");
        }

        identity = validateIdentity(
          await repository.createIdentity({
            marketId: command.marketId,
            sellerType: command.sellerType,
            userId,
          }, session),
          command,
        );
      } else {
        identity = validateIdentity(
          rawIdentity,
          command,
        );

        if (command.expectedRevision === 0) {
          throw new PolicyDenied("conflict");
        }

        const rawLatest =
          await repository.findLatestRevision(
            identity.policyId,
            session,
          );

        const latest =
          sellerVerificationPolicySchema.parse(
            rawLatest,
          );

        if (
          latest.policyId !== identity.policyId ||
          latest.marketId !== identity.marketId ||
          latest.sellerType !== identity.sellerType
        ) {
          throw new Error("Policy revision scope mismatch");
        }

        if (
          latest.policyRevision !==
          command.expectedRevision
        ) {
          throw new PolicyDenied("conflict");
        }
      }

      const next = sellerVerificationPolicySchema.parse({
        policyId: identity.policyId,
        policyRevision: command.expectedRevision + 1,
        marketId: identity.marketId,
        sellerType: identity.sellerType,
        requirements: command.requirements,
      });

      const revisionId = objectId.parse(
        await repository.appendRevision({
          ...next,
          userId,
          changeReason: command.changeReason,
        }, session),
      );

      await repository.appendAudit({
        policyId: identity.policyId,
        revisionId,
        userId,
        changeReason: command.changeReason,
        requestId,
      }, session);

      return {
        ok: true,
        policyId: identity.policyId,
        revisionId,
        policyRevision: next.policyRevision,
        status: "candidate",
      };
    });
  } catch (error) {
    return {
      ok: false,
      code: error instanceof PolicyDenied
        ? error.code
        : isDuplicateKey(error)
          ? "conflict"
          : "unavailable",
    };
  }
}

export function createPolicyManagementRepository():
  PolicyManagementRepository {
  const base = createSellerReviewStartRepository();

  return {
    connect: base.connect,
    runTransaction: base.runTransaction,
    findAccountStatus: base.findAccountStatus,
    listActiveGrants: base.listActiveGrants,

    async findIdentity(marketId, sellerType, session) {
      const row =
        await SellerVerificationPolicyIdentity.findOne({
          marketId,
          sellerType,
        }).select({
          _id: 1,
          marketId: 1,
          sellerType: 1,
        }).session(session);

      return row ? {
        policyId: row._id.toString(),
        marketId: row.marketId,
        sellerType: row.sellerType,
      } : null;
    },

    async createIdentity(input, session) {
      const [row] =
        await SellerVerificationPolicyIdentity.create([{
          marketId: input.marketId,
          sellerType: input.sellerType,
          createdBy: input.userId,
        }], { session });

      if (!row) {
        throw new Error("Policy identity not created");
      }

      return {
        policyId: row._id.toString(),
        marketId: row.marketId,
        sellerType: row.sellerType,
      };
    },

    async findLatestRevision(policyId, session) {
      const row =
        await SellerVerificationPolicyRevision.findOne({
          policyId,
        }).sort({
          policyRevision: -1,
        }).session(session);

      return row ? {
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
          requirement => ({
            requirementId: requirement.requirementId,
            requiresExpiry: requirement.requiresExpiry,
            maxAgeDays: requirement.maxAgeDays,
          }),
        ),
      } : null;
    },

    async appendRevision(input, session) {
      const {
        userId,
        ...revision
      } = input;

      const [row] =
        await SellerVerificationPolicyRevision.create([{
          ...revision,
          createdBy: userId,
        }], { session });

      if (!row) {
        throw new Error("Policy revision not created");
      }

      return row._id.toString();
    },

    async appendAudit(input, session) {
      await AuditEvent.create([{
        actorType: "user",
        actorUserId: input.userId,
        action: "seller.verification.policy_revision_created",
        targetType: "seller_verification_revision",
        targetId: input.revisionId,
        scopeType: "seller_verification_policy",
        scopeId: input.policyId,
        outcome: "success",
        reason: input.changeReason,
        requestId: input.requestId,
        changedFields: [
          "policyId",
          "policyRevision",
          "marketId",
          "sellerType",
          "requirements",
        ],
      }], { session });
    },
  };
}
