import "server-only";

import type { ClientSession } from "mongoose";
import { z } from "zod";
import { sellerVerificationPolicySchema } from "../auth/seller-verification-policy";

const scopeSchema = z.object({
  marketId: sellerVerificationPolicySchema.shape.marketId,
  sellerType: sellerVerificationPolicySchema.shape.sellerType,
});
type ApprovalScope = z.infer<typeof scopeSchema>;
const revisionSchema = z.number().int().positive();
type Fence = { _id: string; revision: number };

function marketFenceId(scope: ApprovalScope) {
  const { marketId, sellerType } = scopeSchema.parse(scope);
  return JSON.stringify([marketId, sellerType]);
}

async function accessFence(id: string, session: ClientSession) {
  if (!session.inTransaction()) throw new Error("Seller authority fence requires an active transaction");
  const { connectToDatabase } = await import("../db");
  const connection = await connectToDatabase();
  return { collection: connection.connection.collection<Fence>("sellerapprovalfences"), id };
}

export async function readSellerApprovalFence(scope: ApprovalScope, session: ClientSession) {
  const { collection, id } = await accessFence(marketFenceId(scope), session);
  const row = await collection.findOne({ _id: id }, { session });
  return row === null ? null : revisionSchema.parse(row.revision);
}

/** Call in the same transaction as the authority change and its audit. */
export function advanceSellerApprovalFence(scope: ApprovalScope, session: ClientSession) {
  return advanceFence(marketFenceId(scope), session);
}

/** Claim platform authority before market/entity or application contention. */
export function advancePlatformAuthorityFence(session: ClientSession) {
  return advanceFence(JSON.stringify(["platform-authority"]), session);
}

async function advanceFence(key: string, session: ClientSession) {
  const { collection, id } = await accessFence(key, session);
  const row = await collection.findOneAndUpdate(
    { _id: id, revision: { $gte: 1, $lt: Number.MAX_SAFE_INTEGER } },
    { $inc: { revision: 1 } },
    { session, upsert: true, returnDocument: "after" },
  );
  return revisionSchema.parse(row?.revision);
}

/**
 * A future approval must contend on the observed revision inside the same
 * transaction as revalidation and the lifecycle write. A claim covers only
 * authority writers already enrolled on this record.
 */
export async function claimSellerApprovalFence(scope: ApprovalScope, expectedRevision: number, session: ClientSession) {
  const expected = revisionSchema.parse(expectedRevision);
  // Enforce the same safe integer contract for the next revision.
  revisionSchema.parse(expected + 1);
  const { collection, id } = await accessFence(marketFenceId(scope), session);
  const result = await collection.updateOne({ _id: id, revision: expected }, { $inc: { revision: 1 } }, { session });
  return result.modifiedCount === 1;
}
