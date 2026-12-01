import "server-only";

import { createHash, randomUUID } from "node:crypto";
import type { ClientSession } from "mongoose";
import { AuditEvent } from "../models/audit-event";
import { SessionAuthority } from "../models/session-authority";
import { fenceActiveAccount } from "./transactional-authorization";

const maxLifetime = 30 * 24 * 60 * 60 * 1000;

function accountId(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{24}$/i.test(value);
}

function digest(value: unknown): string | null {
  if (typeof value !== "string" || !/^[a-f0-9]{64}$/.test(value)) return null;
  return createHash("sha256").update("manticore:session-authority:").update(value).digest("hex");
}

function requireTransaction(session: ClientSession) {
  if (!session.inTransaction()) throw new Error("Session authority requires an active transaction");
}

function activeFilter(userId: unknown, binding: unknown) {
  const bindingHash = digest(binding);
  if (!accountId(userId) || !bindingHash) return null;
  return { userId, bindingHash, revokedAt: { $type: 10 }, expiresAt: { $gt: new Date() } };
}

async function audit(userId: string, action: string, targetId: string, session: ClientSession) {
  await AuditEvent.create([{
    actorType: "user", actorUserId: userId, action, targetType: "session_authority",
    targetId, outcome: "success", requestId: randomUUID(),
  }], { session });
}

/** Internal issuance after trusted authentication. The binding is never stored directly. */
export async function registerSessionAuthority(userId: string, binding: unknown, expiresAt: Date, session: ClientSession) {
  requireTransaction(session);
  const bindingHash = digest(binding);
  const remaining = expiresAt instanceof Date ? expiresAt.getTime() - Date.now() : NaN;
  if (!accountId(userId) || !bindingHash || !Number.isFinite(remaining) || remaining <= 0 || remaining > maxLifetime ||
      !await fenceActiveAccount(userId, session)) return false;
  const [authority] = await SessionAuthority.create([{ userId, bindingHash, expiresAt }], { session });
  await audit(userId, "session.authority.issued", authority._id.toString(), session);
  return true;
}

/** Requires verified JWT identity; the binding alone grants no authentication. */
export async function hasSessionAuthority(userId: unknown, binding: unknown): Promise<boolean> {
  const filter = activeFilter(userId, binding);
  if (!filter) return false;
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  return Boolean(await SessionAuthority.exists(filter));
}

/** Called after the account fence and before sensitive mutation or grant writes. */
export async function fenceSessionAuthority(userId: unknown, binding: unknown, session: ClientSession) {
  requireTransaction(session);
  const filter = activeFilter(userId, binding);
  if (!filter) return false;
  const result = await SessionAuthority.updateOne(filter, { $set: { writeToken: randomUUID() } }, { session, timestamps: false });
  return result.modifiedCount === 1;
}

/** Internal rotation preserves absolute expiry and invalidates the old binding atomically. */
export async function rotateSessionAuthority(userId: string, binding: unknown, replacement: unknown, session: ClientSession) {
  requireTransaction(session);
  const filter = activeFilter(userId, binding);
  const bindingHash = digest(replacement);
  if (!filter || !bindingHash || filter.bindingHash === bindingHash || !await fenceActiveAccount(userId, session)) return false;
  const authority = await SessionAuthority.findOneAndUpdate(filter, { $set: { revokedAt: new Date() } }, { session });
  if (!authority) return false;
  await SessionAuthority.create([{ userId, bindingHash, expiresAt: authority.expiresAt }], { session });
  await audit(userId, "session.authority.rotated", authority._id.toString(), session);
  return true;
}

export async function revokeSessionAuthority(userId: string, binding: unknown, session: ClientSession) {
  requireTransaction(session);
  const filter = activeFilter(userId, binding);
  if (!filter || !await fenceActiveAccount(userId, session)) return false;
  const authority = await SessionAuthority.findOneAndUpdate(filter, { $set: { revokedAt: new Date() } }, { session });
  if (!authority) return false;
  await audit(userId, "session.authority.revoked", authority._id.toString(), session);
  return true;
}

/** Internal account-wide revocation. Serialize with issuance through the account write. */
export async function revokeAllSessionAuthorities(userId: string, session: ClientSession) {
  requireTransaction(session);
  if (!accountId(userId) || !await fenceActiveAccount(userId, session)) return 0;
  const result = await SessionAuthority.updateMany(
    { userId, revokedAt: { $type: 10 } }, { $set: { revokedAt: new Date() } }, { session },
  );
  if (result.modifiedCount > 0) await audit(userId, "session.authority.revoked_all", userId, session);
  return result.modifiedCount;
}
