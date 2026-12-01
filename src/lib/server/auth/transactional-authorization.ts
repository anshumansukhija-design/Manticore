import "server-only";

import { randomUUID } from "node:crypto";
import { Types, type ClientSession } from "mongoose";
import { AccessGrant } from "../models/access-grant";
import { UserAccount } from "../models/user-account";
import type { TrustedAccessGrant } from "./authorization-policy";

function requireTransaction(session: ClientSession) {
  if (!session.inTransaction()) throw new Error("Authorization write requires an active transaction");
}

/** Touch the same account document that suspension or closure must update. */
export async function fenceActiveAccount(userId: string, session: ClientSession): Promise<"active" | null> {
  requireTransaction(session);
  const result = await UserAccount.updateOne(
    { _id: userId, $expr: { $eq: ["$status", "active"] } },
    { $set: { authorizationWriteToken: randomUUID() } },
    { session, timestamps: false },
  );
  return result.modifiedCount === 1 ? "active" : null;
}

/** Touch the exact grant that authorizes this operation, after fencing the account. */
export async function fenceActiveGrant(
  userId: string,
  grant: { role: "admin"; scopeId: null } | { role: "seller"; scopeId: string },
  session: ClientSession,
): Promise<TrustedAccessGrant[]> {
  requireTransaction(session);
  const { role, scopeId } = grant;
  const scope = scopeId === null ? null : new Types.ObjectId(scopeId);
  const result = await AccessGrant.updateOne(
    {
      userId, role, status: "active", scopeId: scope,
      $expr: { $and: [
        { $eq: ["$userId", new Types.ObjectId(userId)] },
        { $eq: ["$role", role] },
        { $eq: ["$status", "active"] },
        { $eq: ["$scopeId", scope] },
      ] },
    },
    { $set: { authorizationWriteToken: randomUUID() } },
    { session, timestamps: false },
  );
  return result.modifiedCount === 1 ? [{ userId, role, status: "active", scopeId }] : [];
}
