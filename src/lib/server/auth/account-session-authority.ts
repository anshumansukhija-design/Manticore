import "server-only";

import type { ClientSession } from "mongoose";
import { z } from "zod";
import { AccountSession } from "../models/account-session";
import { UserAccount } from "../models/user-account";
import { hashStepUpSession } from "./admin-step-up-proof";

export const ACCOUNT_SESSION_MAX_AGE = 30 * 24 * 60 * 60;
const accountId = z.string().regex(/^[a-f0-9]{24}$/);
const sessionId = z.string().regex(/^[a-f0-9]{64}$/);
const epochSchema = z.number().int().nonnegative();

export async function registerBoundAccountSession(userId: string, binding: string): Promise<number | null> {
  if (!accountId.safeParse(userId).success || !sessionId.safeParse(binding).success) return null;
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  const account = await UserAccount.findOne({ _id: userId, $expr: { $eq: ["$status", "active"] } }).select({ sessionEpoch: 1 }).lean();
  if (!account) return null;
  const epoch = epochSchema.safeParse(account.sessionEpoch === undefined ? 0 : account.sessionEpoch);
  if (!epoch.success) return null;
  const issuedAt = new Date();
  await AccountSession.create({
    _id: hashStepUpSession(binding), userId, epoch: epoch.data, issuedAt,
    expiresAt: new Date(issuedAt.getTime() + ACCOUNT_SESSION_MAX_AGE * 1000),
  });
  return epoch.data;
}

export async function isBoundAccountSessionActive(
  userId: string, binding: string, epoch: unknown, transaction?: ClientSession,
): Promise<boolean> {
  if (!accountId.safeParse(userId).success || !sessionId.safeParse(binding).success ||
      !epochSchema.safeParse(epoch).success) return false;
  if (!transaction) {
    const { connectToDatabase } = await import("../db");
    await connectToDatabase();
  } else if (!transaction.inTransaction()) return false;

  const account = await UserAccount.findOne({ _id: userId, $expr: { $eq: ["$status", "active"] } })
    .select({ sessionEpoch: 1 }).session(transaction ?? null).lean();
  if (!account || (account.sessionEpoch === undefined ? 0 : account.sessionEpoch) !== epoch) return false;

  const now = new Date();
  return await AccountSession.exists({
    _id: hashStepUpSession(binding), userId, epoch, issuedAt: { $lte: now }, expiresAt: { $gt: now },
    $expr: { $and: [
      { $eq: [{ $type: "$userId" }, "objectId"] },
      { $eq: [{ $type: "$issuedAt" }, "date"] },
      { $eq: [{ $type: "$expiresAt" }, "date"] },
      { $eq: ["$epoch", epoch] },
      { $eq: [{ $type: "$revokedAt" }, "null"] },
      { $eq: [{ $type: "$revokedBy" }, "null"] },
    ] },
  }).session(transaction ?? null) !== null;
}
