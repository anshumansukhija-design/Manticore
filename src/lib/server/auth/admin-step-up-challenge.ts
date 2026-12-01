import "server-only";

import { createHash, randomBytes } from "node:crypto";
import mongoose, { type ClientSession } from "mongoose";
import { AdminStepUpChallenge } from "../models/admin-step-up-challenge";
import { AdminStepUpProof } from "../models/admin-step-up-proof";
import { AuthIdentity } from "../models/auth-identity";
import { fenceActiveSession } from "./session-authority";
import { fenceActiveGrant } from "./transactional-authorization";
import { hashStepUpProof, hashStepUpSession, STEP_UP_MAX_AGE_MS } from "./admin-step-up-proof";

type Provider = "google" | "apple";
type Context = { actorId: string; sessionId: string; provider: Provider };
type ChallengeInput = Context & { commandDigest: string };

/**
 * INTERNAL ONLY: claims from a future trusted OIDC adapter after signature,
 * issuer, audience, expiry, state, nonce and PKCE checks. Never request JSON.
 */
export type ValidatedProviderCallback = Context & {
  state: string;
  nonce: string;
  subject: string;
  authTime: number;
};

const hex = /^[a-f0-9]{64}$/;
const actor = /^[a-f0-9]{24}$/;
const random = () => randomBytes(32).toString("hex");
const hash = (domain: string, value: string) =>
  createHash("sha256").update(domain + ":" + value).digest("hex");

function validContext(value: Context): boolean {
  return actor.test(value.actorId) && hex.test(value.sessionId) &&
    (value.provider === "google" || value.provider === "apple");
}

/** Conservative second-precision cutoff: reject authentication before initiation. */
export function buildChallengeConsumptionFilter(input: ValidatedProviderCallback, now: Date) {
  if (!validContext(input) || !hex.test(input.state) || !hex.test(input.nonce) ||
      typeof input.subject !== "string" || input.subject.length < 1 ||
      input.subject.length > 255 || input.subject !== input.subject.trim() ||
      !Number.isSafeInteger(input.authTime) || input.authTime < 0 ||
      !Number.isFinite(now.getTime())) return null;
  const authenticatedAt = input.authTime * 1000;
  if (!Number.isSafeInteger(authenticatedAt) || authenticatedAt > now.getTime() ||
      authenticatedAt <= now.getTime() - STEP_UP_MAX_AGE_MS) return null;
  return {
    stateHash: hash("step-up-state", input.state),
    nonceHash: hash("step-up-nonce", input.nonce),
    actorId: input.actorId,
    sessionHash: hashStepUpSession(input.sessionId),
    provider: input.provider,
    subject: input.subject,
    consumedAt: null,
    issuedAt: { $lte: new Date(authenticatedAt) },
    expiresAt: { $gt: now },
  };
}

async function linkedAdminSubject(context: Context, session: ClientSession): Promise<string | null> {
  if (!await fenceActiveSession(context.actorId, session, context.sessionId) ||
      (await fenceActiveGrant(context.actorId, { role: "admin", scopeId: null }, session)).length !== 1) {
    throw new ChallengeDenied();
  }
  const identity = await AuthIdentity.findOne({
    userId: context.actorId, provider: context.provider,
  }).select({ providerAccountId: 1 }).session(session).lean();
  return identity?.providerAccountId ?? null;
}

class ChallengeDenied extends Error {}

async function transaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T | null> {
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(() => work(session));
  } catch (error) {
    if (error instanceof ChallengeDenied) return null;
    throw error;
  } finally {
    await session.endSession();
  }
}

/**
 * Internal primitive only; a future route must resolve session and validated
 * command server-side and require provider acceptance before calling.
 */
export async function createAdminStepUpChallenge(input: ChallengeInput) {
  if (!validContext(input) || !hex.test(input.commandDigest)) return null;
  return transaction(async (session) => {
    const subject = await linkedAdminSubject(input, session);
    if (!subject) throw new ChallengeDenied();
    const state = random();
    const nonce = random();
    const issuedAt = new Date();
    await AdminStepUpChallenge.create([{
      stateHash: hash("step-up-state", state),
      nonceHash: hash("step-up-nonce", nonce),
      actorId: input.actorId,
      sessionHash: hashStepUpSession(input.sessionId),
      provider: input.provider,
      subject,
      commandDigest: input.commandDigest,
      issuedAt,
      expiresAt: new Date(issuedAt.getTime() + STEP_UP_MAX_AGE_MS),
    }], { session });
    return { state, nonce };
  });
}

/**
 * Internal completion primitive. No public callback or live provider is wired.
 * The adapter must establish genuine authentication and current session binding.
 * Errors after consuming the challenge abort the transaction.
 */
export async function completeAdminStepUpChallenge(input: ValidatedProviderCallback) {
  return transaction(async (session) => {
    const now = new Date();
    const filter = buildChallengeConsumptionFilter(input, now);
    if (!filter) return null;
    const subject = await linkedAdminSubject(input, session);
    if (!subject || subject !== input.subject) throw new ChallengeDenied();
    const challenge = await AdminStepUpChallenge.findOneAndUpdate(
      filter, { $set: { consumedAt: now } },
      { session, new: true, runValidators: true },
    ).lean();
    if (!challenge) throw new ChallengeDenied();
    const proof = random();
    const verifiedAt = new Date(input.authTime * 1000);
    const expiresAt = new Date(Math.min(
      verifiedAt.getTime() + STEP_UP_MAX_AGE_MS,
      challenge.expiresAt.getTime(),
    ));
    if (expiresAt <= now) throw new Error("Expired step-up challenge");
    await AdminStepUpProof.create([{
      proofHash: hashStepUpProof(proof),
      actorId: input.actorId,
      sessionHash: hashStepUpSession(input.sessionId),
      action: "auth.methods.update",
      commandDigest: challenge.commandDigest,
      verifiedAt,
      expiresAt,
    }], { session });
    return { proof, expiresAt };
  });
}
