import "server-only";

import { createHash, randomBytes, randomUUID } from "node:crypto";
import mongoose, { Types, type ClientSession } from "mongoose";
import { AuthIdentity } from "../models/auth-identity";
import { AuditEvent } from "../models/audit-event";
import { SessionAuthority } from "../models/session-authority";
import { UserAccount } from "../models/user-account";
import { fenceActiveAccount, fenceActiveGrant } from "./transactional-authorization";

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
  return {
    userId, bindingHash, revokedAt: null, expiresAt: { $gt: new Date() },
    $expr: { $and: [
      { $eq: ["$userId", new Types.ObjectId(userId)] },
      { $eq: ["$bindingHash", bindingHash] },
      { $eq: [{ $type: "$revokedAt" }, "null"] },
      { $eq: [{ $type: "$expiresAt" }, "date"] },
    ] },
  };
}

export type SessionIdentity = { userId: string; sessionId: string };
export type SessionIdentityResolver = () => Promise<unknown>;

export async function resolveSessionIdentity(): Promise<SessionIdentity | null> {
  const { auth } = await import("../../../auth");
  const session = await auth();
  return parseSessionIdentity({
    userId: session?.user?.id,
    sessionId: (session as { manticoreSessionId?: unknown } | null)?.manticoreSessionId,
  });
}

export function parseSessionIdentity(value: unknown): SessionIdentity | null {
  if (!value || typeof value !== "object" || !("userId" in value) || !("sessionId" in value)) return null;
  const { userId, sessionId } = value;
  return accountId(userId) && typeof sessionId === "string" && /^[a-f0-9]{64}$/.test(sessionId)
    ? { userId: userId.toLowerCase(), sessionId }
    : null;
}

type SessionActor =
  | { kind: "user"; identity: SessionIdentity }
  | { kind: "system"; purpose: "account_lifecycle" | "account_recovery" | "credential_change" };

class SessionActorDenied extends Error {
  constructor() { super("Session authority actor denied"); }
}

async function authorizeRevocation(actor: SessionActor, userId: string, session: ClientSession) {
  if (actor.kind === "system" && ["account_lifecycle", "account_recovery", "credential_change"].includes(actor.purpose)) return;
  if (actor.kind !== "user") throw new SessionActorDenied();
  const identity = parseSessionIdentity(actor.identity);
  if (!identity || !await fenceActiveSession(identity.userId, session, identity.sessionId)) throw new SessionActorDenied();
  if (identity.userId !== userId.toLowerCase() &&
      (await fenceActiveGrant(identity.userId, { role: "admin", scopeId: null }, session)).length !== 1) {
    throw new SessionActorDenied();
  }
}

async function audit(userId: string, action: string, targetId: string, session: ClientSession, actor?: SessionActor) {
  await AuditEvent.create([{
    actorType: actor?.kind === "system" ? "system" : "user",
    actorUserId: actor?.kind === "system" ? null : (actor?.identity.userId ?? userId),
    action, targetType: "session_authority", targetId, scopeType: "affected_account", scopeId: userId.toLowerCase(),
    ...(actor?.kind === "system" ? { reason: actor.purpose } : {}),
    outcome: "success", requestId: randomUUID(),
  }], { session });
}

/** Internal issuance after trusted authentication. The binding is never stored directly. */
export async function registerSessionAuthority(userId: string, binding: unknown, expiresAt: Date, session: ClientSession) {
  requireTransaction(session);
  const bindingHash = digest(binding);
  const remaining = expiresAt instanceof Date ? expiresAt.getTime() - Date.now() : NaN;
  if (!accountId(userId) || !bindingHash || !Number.isFinite(remaining) || remaining <= 0 || remaining > maxLifetime ||
      !await fenceActiveAccount(userId, session)) return false;
  await insertAuthority(userId, bindingHash, expiresAt, session);
  return true;
}

async function insertAuthority(userId: string, bindingHash: string, expiresAt: Date, session: ClientSession) {
  const [authority] = await SessionAuthority.create([{ userId, bindingHash, expiresAt }], { session });
  await audit(userId, "session.authority.issued", authority._id.toString(), session);
}

type LinkedProvider = "google" | "apple";
const attemptLifetime = 5 * 60 * 1000;
const linkedAttempts = new WeakMap<object, {
  userId: string; provider: LinkedProvider; subject: string; identityId: string;
  generation: string | null; binding: string; validUntil: number;
}>();

/** Trusted, process-local context for a known linked account before provider verification. */
export async function beginLinkedSessionAttempt(userId: string, provider: LinkedProvider, session: ClientSession) {
  requireTransaction(session);
  if (!accountId(userId) || (provider !== "google" && provider !== "apple")) return null;
  const account = await UserAccount.findOne({ _id: userId, $expr: { $eq: ["$status", "active"] } })
    .select("+sessionGeneration").session(session).lean();
  if (!account || (account.sessionGeneration !== undefined &&
      (typeof account.sessionGeneration !== "string" || !/^[a-f0-9-]{36}$/.test(account.sessionGeneration)))) return null;
  const identity = await AuthIdentity.findOne({ userId, provider }).session(session).lean();
  if (!identity || typeof identity.providerAccountId !== "string" || !identity.providerAccountId) return null;
  const handle = {};
  linkedAttempts.set(handle, {
    userId, provider, subject: identity.providerAccountId, identityId: identity._id.toString(),
    generation: account.sessionGeneration ?? null,
    binding: randomBytes(32).toString("hex"), validUntil: Date.now() + attemptLifetime,
  });
  return handle;
}

/** Claims must come from the trusted provider verifier after successful authentication. */
export async function finishLinkedSessionAttempt(
  handle: object, verified: { provider: LinkedProvider; subject: string }, expiresAt: Date, session: ClientSession,
) {
  requireTransaction(session);
  const attempt = linkedAttempts.get(handle);
  const now = Date.now();
  const remaining = expiresAt instanceof Date ? expiresAt.getTime() - now : NaN;
  if (!attempt || attempt.validUntil <= now || attempt.provider !== verified.provider || attempt.subject !== verified.subject ||
      !Number.isFinite(remaining) || remaining <= 0 || remaining > maxLifetime) return null;
  const linked = await AuthIdentity.exists({
    _id: attempt.identityId, userId: attempt.userId, provider: verified.provider, providerAccountId: verified.subject,
  }).session(session);
  if (!linked) return null;
  const generation = attempt.generation === null
    ? { $eq: [{ $type: "$sessionGeneration" }, "missing"] }
    : { $eq: ["$sessionGeneration", attempt.generation] };
  const account = await UserAccount.updateOne({
    _id: attempt.userId, $expr: { $and: [{ $eq: ["$status", "active"] }, generation] },
  }, { $set: { authorizationWriteToken: randomUUID() } }, { session, timestamps: false });
  if (account.modifiedCount !== 1) return null;
  const bindingHash = digest(attempt.binding);
  if (!bindingHash) throw new Error("Invalid trusted session binding");
  await insertAuthority(attempt.userId, bindingHash, expiresAt, session);
  return { binding: attempt.binding };
}

/** Requires verified JWT identity; the binding alone grants no authentication. */
export async function hasSessionAuthority(userId: unknown, binding: unknown): Promise<boolean> {
  const identity = parseSessionIdentity({ userId, sessionId: binding });
  if (!identity) return false;
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  return mongoose.connection.transaction(async session => Boolean(
    await readActiveSession(identity.userId, session, identity.sessionId),
  ), { readConcern: { level: "snapshot" } });
}

/** Called after the account fence and before sensitive mutation or grant writes. */
export async function fenceSessionAuthority(userId: unknown, binding: unknown, session: ClientSession) {
  requireTransaction(session);
  const filter = activeFilter(userId, binding);
  if (!filter) return false;
  const result = await SessionAuthority.updateOne(filter, { $set: { writeToken: randomUUID() } }, { session, timestamps: false });
  return result.modifiedCount === 1;
}

/** Use the caller's read snapshot for account, session and protected data. */
export async function readActiveSession(userId: string, session: ClientSession, binding: string) {
  requireTransaction(session);
  const filter = activeFilter(userId, binding);
  if (!filter) return null;
  const account = await UserAccount.exists({ _id: userId, $expr: { $eq: ["$status", "active"] } }).session(session);
  return account && await SessionAuthority.exists(filter).session(session) ? "active" as const : null;
}

/** Write order shared by protected commands: account, session, then optional grant. */
export async function fenceActiveSession(userId: string, session: ClientSession, binding: string) {
  if (!activeFilter(userId, binding)) return null;
  return await fenceActiveAccount(userId, session) && await fenceSessionAuthority(userId, binding, session)
    ? "active" as const : null;
}

/** Internal rotation preserves absolute expiry and invalidates the old binding atomically. */
export async function rotateSessionAuthority(userId: string, binding: unknown, replacement: unknown, session: ClientSession) {
  requireTransaction(session);
  const filter = activeFilter(userId, binding);
  const bindingHash = digest(replacement);
  if (!filter || !bindingHash || filter.bindingHash === bindingHash ||
      !await SessionAuthority.exists(filter).session(session) || !await fenceActiveAccount(userId, session)) return false;
  const authority = await SessionAuthority.findOneAndUpdate(filter, { $set: { revokedAt: new Date() } }, { session });
  if (!authority) throw new SessionActorDenied();
  await SessionAuthority.create([{ userId, bindingHash, expiresAt: authority.expiresAt }], { session });
  await audit(userId, "session.authority.rotated", authority._id.toString(), session);
  return true;
}

export async function revokeSessionAuthority(userId: string, binding: unknown, actor: SessionActor, session: ClientSession) {
  requireTransaction(session);
  const filter = activeFilter(userId, binding);
  if (!filter || !await SessionAuthority.exists(filter).session(session)) return false;
  await authorizeRevocation(actor, userId, session);
  const authority = await SessionAuthority.findOneAndUpdate(filter, { $set: { revokedAt: new Date() } }, { session });
  if (!authority) throw new SessionActorDenied();
  await audit(userId, "session.authority.revoked", authority._id.toString(), session, actor);
  return true;
}

/** Internal account-wide revocation. Serialize with issuance through the account write. */
export async function revokeAllSessionAuthorities(userId: string, actor: SessionActor, session: ClientSession) {
  requireTransaction(session);
  if (!accountId(userId)) return 0;
  await authorizeRevocation(actor, userId, session);
  // Match disabled accounts too, including during recovery. Updating this record
  // prevents a concurrent issuance or reactivation from escaping the sweep.
  const account = await UserAccount.updateOne({ _id: userId },
    { $set: { authorizationWriteToken: randomUUID(), sessionGeneration: randomUUID() } }, { session, timestamps: false });
  if (account.modifiedCount !== 1) throw new SessionActorDenied();
  return invalidateAccountSessions(userId, actor, session);
}

async function invalidateAccountSessions(userId: string, actor: SessionActor, session: ClientSession) {
  const result = await SessionAuthority.updateMany(
    { userId, revokedAt: null }, { $set: { revokedAt: new Date() } }, { session },
  );
  if (result.modifiedCount > 0) await audit(userId, "session.authority.revoked_all", userId, session, actor);
  return result.modifiedCount;
}


// Trusted internal lifecycle boundary. Callers must establish the triggering
// policy before invoking it. Closed accounts have no reactivation path here.
export async function transitionSessionAccountStatus(
  userId: string,
  expectedStatus: "active" | "suspended",
  nextStatus: "active" | "suspended" | "closed",
  session: ClientSession,
) {
  requireTransaction(session);
  if (!accountId(userId) ||
      !((expectedStatus === "active" && (nextStatus === "suspended" || nextStatus === "closed")) ||
        (expectedStatus === "suspended" && (nextStatus === "active" || nextStatus === "closed")))) return false;
  const result = await UserAccount.updateOne(
    { _id: userId, $expr: { $eq: ["$status", expectedStatus] } },
    { $set: { status: nextStatus, authorizationWriteToken: randomUUID(), sessionGeneration: randomUUID() } },
    { session, runValidators: true },
  );
  if (result.modifiedCount !== 1) return false;
  const actor = { kind: "system", purpose: "account_lifecycle" } as const;
  await invalidateAccountSessions(userId, actor, session);
  await audit(userId, `session.authority.account_${nextStatus}`, userId, session, actor);
  return true;
}
