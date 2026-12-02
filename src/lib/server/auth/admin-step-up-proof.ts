import "server-only";

import { createHash } from "node:crypto";
import type { ClientSession } from "mongoose";
import { isAdminStepUpAction, type AdminStepUpAction } from "./admin-step-up-actions";
import { AdminStepUpProof } from "../models/admin-step-up-proof";

export const STEP_UP_MAX_AGE_MS = 5 * 60 * 1000;
const opaquePattern = /^[a-f0-9]{64}$/;
const objectIdPattern = /^[a-f0-9]{24}$/;

export type StepUpBinding = {
  proof: string;
  actorId: string;
  sessionId: string;
  action: AdminStepUpAction;
  commandDigest: string;
};

export type StepUpFilter = {
  proofHash: string;
  actorId: string;
  sessionHash: string;
  action: AdminStepUpAction;
  commandDigest: string;
  consumedAt: null;
  verifiedAt: { $gte: Date; $lte: Date };
  expiresAt: { $gt: Date };
};

function digest(domain: string, value: string): string {
  return createHash("sha256").update(domain + ":" + value).digest("hex");
}

/** Storage identifiers only. Neither an issuer nor proof of authentication. */
export function hashStepUpProof(proof: string): string {
  return digest("admin-step-up-proof", proof);
}

export function hashStepUpSession(sessionId: string): string {
  return digest("admin-step-up-session", sessionId);
}

export function buildStepUpConsumptionFilter(
  binding: StepUpBinding,
  now: Date,
): StepUpFilter | null {
  if (!opaquePattern.test(binding.proof) ||
      !objectIdPattern.test(binding.actorId) ||
      !opaquePattern.test(binding.sessionId) ||
      !isAdminStepUpAction(binding.action) ||
      !opaquePattern.test(binding.commandDigest) ||
      !Number.isFinite(now.getTime())) return null;

  return {
    proofHash: hashStepUpProof(binding.proof),
    actorId: binding.actorId,
    sessionHash: hashStepUpSession(binding.sessionId),
    action: binding.action,
    commandDigest: binding.commandDigest,
    consumedAt: null,
    verifiedAt: {
      $gte: new Date(now.getTime() - STEP_UP_MAX_AGE_MS),
      $lte: now,
    },
    expiresAt: { $gt: now },
  };
}

type Consume = (filter: StepUpFilter, now: Date, session: ClientSession) => Promise<boolean>;

const consumeStoredProof: Consume = async (filter, now, session) => {
  const result = await AdminStepUpProof.findOneAndUpdate(
    { ...filter, $expr: { $eq: [{ $type: "$consumedAt" }, "null"] } }, { $set: { consumedAt: now } },
    { session, new: true, runValidators: true },
  ).select({ _id: 1 }).lean();
  return result !== null;
};

/**
 * Call only with a trusted server session binding inside the same transaction
 * as the authorized mutation. A false result must deny the action.
 * Storage failures propagate so callers can abort the transaction.
 * This primitive does not issue proofs or establish verified authentication.
 */
export async function consumeAdminStepUpProof(
  binding: StepUpBinding,
  session: ClientSession,
  dependencies: { now?: () => Date; consume?: Consume } = {},
): Promise<boolean> {
  if (!session.inTransaction()) return false;
  const now = dependencies.now?.() ?? new Date();
  const filter = buildStepUpConsumptionFilter(binding, now);
  if (!filter) return false;
  return (dependencies.consume ?? consumeStoredProof)(filter, now, session);
}
