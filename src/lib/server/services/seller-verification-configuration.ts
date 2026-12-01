import "server-only";

import { randomUUID } from "node:crypto";
import type { ClientSession } from "mongoose";
import { z } from "zod";
import { fenceActiveSession, parseSessionIdentity, resolveSessionIdentity, type SessionIdentity, type SessionIdentityResolver } from "../auth/session-authority";
import { fenceActiveGrant } from "../auth/transactional-authorization";
import { AuditEvent } from "../models/audit-event";
import { SellerApplication } from "../models/seller-application";
import { SellerAgreementVersion, SellerVerificationCase, SellerVerificationPolicy, SellerVerificationPolicyHead } from "../models/seller-verification";
import { createSellerApplicationServiceRepository } from "./seller-application-service";
import { agreementVersionContents, verificationId, verificationMarket, verificationPolicyContents, verificationRevision, verificationSellerType } from "./seller-verification-policy";

const publishSchema = z.strictObject({
  market: verificationMarket,
  sellerType: verificationSellerType,
  expectedPolicyId: verificationId.nullable(),
  contents: verificationPolicyContents.strict(),
});
const assignmentSchema = z.strictObject({
  applicationId: verificationId,
  market: verificationMarket,
  expectedUpdatedAt: z.iso.datetime({ precision: 3 }),
});
type ApprovalRequest =
  | { kind: "publish"; command: z.infer<typeof publishSchema> }
  | { kind: "assign"; command: z.infer<typeof assignmentSchema>; sellerType: z.infer<typeof verificationSellerType> };
type Dependencies = {
  resolveSession?: SessionIdentityResolver;
  repository?: Pick<ReturnType<typeof createSellerApplicationServiceRepository>, "connect" | "runTransaction">;
  // Trusted server-side integration only. No approval resolver is wired in
  // production; fixtures may inject one. Never obtain it from request data.
  authorizeConfiguration?: (request: ApprovalRequest, actor: SessionIdentity, session: ClientSession) => Promise<boolean>;
};
type Failure = "invalid" | "unauthenticated" | "forbidden" | "not_found" | "conflict" | "configuration" | "unavailable";
class Denied extends Error {
  constructor(readonly code: Failure) { super(code); }
}
type Result<T extends object> = ({ ok: true } & T) | { ok: false; code: Failure };

async function transact<T extends object>(deps: Dependencies, work: (actor: SessionIdentity, session: ClientSession) => Promise<T>): Promise<Result<T>> {
  try {
    const actor = parseSessionIdentity(await (deps.resolveSession ?? resolveSessionIdentity)());
    if (!actor) return { ok: false, code: "unauthenticated" };
    const repo = deps.repository ?? createSellerApplicationServiceRepository();
    await repo.connect();
    return await repo.runTransaction(async session => {
      if (!await fenceActiveSession(actor.userId, session, actor.sessionId)) throw new Denied("forbidden");
      return { ...await work(actor, session), ok: true as const };
    });
  } catch (error) {
    if (error instanceof Denied) return { ok: false, code: error.code };
    if (error && typeof error === "object" && "code" in error && error.code === 11000)
      return { ok: false, code: "conflict" };
    return { ok: false, code: "unavailable" };
  }
}

async function approval(deps: Dependencies, request: ApprovalRequest, actor: SessionIdentity, session: ClientSession) {
  if (!deps.authorizeConfiguration || await deps.authorizeConfiguration(request, actor, session) !== true)
    throw new Denied("forbidden");
}

async function loadVersion(scope: { market: string; sellerType: string }, id: unknown, now: Date, session: ClientSession) {
  const parsedId = verificationId.safeParse(id?.toString());
  if (!parsedId.success) throw new Denied("configuration");
  const row = await SellerVerificationPolicy.findOne({ ...scope, _id: parsedId.data }).session(session).lean();
  const contents = verificationPolicyContents.safeParse(row);
  const version = verificationRevision.safeParse(row?.version);
  if (!row || !contents.success || !version.success || !(row.effectiveAt instanceof Date) ||
      !Number.isFinite(row.effectiveAt.getTime()) || row.effectiveAt > now)
    throw new Denied("configuration");
  return { id: parsedId.data, version: version.data, contents: contents.data };
}

async function agreement(key: string, version: number, now: Date, session: ClientSession) {
  const row = await SellerAgreementVersion.findOne({ key, version }).session(session).lean();
  const value = agreementVersionContents.safeParse(row);
  if (!value.success || value.data.effectiveAt > now) throw new Denied("configuration");
  return value.data;
}

async function validateAgreements(contents: z.infer<typeof verificationPolicyContents>, now: Date, session: ClientSession,
  previous?: z.infer<typeof verificationPolicyContents>) {
  for (const item of contents.agreements) {
    const next = await agreement(item.key, item.version, now, session);
    const old = previous?.agreements.find(entry => entry.key === item.key);
    if (old) {
      if (item.version < old.version) throw new Denied("conflict");
      const prior = await agreement(old.key, old.version, now, session);
      if (next.reacceptFrom < prior.reacceptFrom) throw new Denied("conflict");
    }
  }
}

async function appendAudit(actor: SessionIdentity, action: string, targetId: string, scopeType: string, scopeId: string, session: ClientSession) {
  await AuditEvent.create([{
    actorType: "user", actorUserId: actor.userId, action, targetType: "seller_verification",
    targetId, scopeType, scopeId, outcome: "success", requestId: randomUUID(),
  }], { session });
}

/** Internal only: publication of already approved configuration, never real legal approval. */
export function publishSellerVerificationPolicy(input: unknown, deps: Dependencies = {}) {
  const parsed = publishSchema.safeParse(input);
  if (!parsed.success) return Promise.resolve({ ok: false as const, code: "invalid" as const });
  const command = parsed.data;
  return transact(deps, async (actor, session) => {
    if ((await fenceActiveGrant(actor.userId, { role: "admin", scopeId: null }, session)).length !== 1)
      throw new Denied("forbidden");
    await approval(deps, { kind: "publish", command }, actor, session);
    const { market, sellerType, expectedPolicyId, contents } = command;
    const scope = { market, sellerType };
    const head = await SellerVerificationPolicyHead.findOne(scope).session(session).lean();
    if ((head ? head.policyId?.toString() : null) !== expectedPolicyId) throw new Denied("conflict");
    const now = new Date();
    const previous = head ? await loadVersion(scope, head.policyId, now, session) : undefined;
    if (previous && previous.version >= Number.MAX_SAFE_INTEGER) throw new Denied("conflict");
    await validateAgreements(contents, now, session, previous?.contents);
    const version = (previous?.version ?? 0) + 1;
    const [row] = await SellerVerificationPolicy.create([{ ...scope, version, effectiveAt: now,
      requirements: contents.requirements, agreements: contents.agreements }], { session });
    if (head) {
      const updated = await SellerVerificationPolicyHead.updateOne(
        { _id: head._id, policyId: expectedPolicyId }, { $set: { policyId: row._id, verificationWriteToken: randomUUID() } },
        { session, runValidators: true },
      );
      if (updated.modifiedCount !== 1) throw new Denied("conflict");
    } else {
      await SellerVerificationPolicyHead.create([{ ...scope, policyId: row._id }], { session });
    }
    await appendAudit(actor, "seller.verification.policy_published", row._id.toString(), "verification_market", market, session);
    return { policyId: row._id.toString(), version };
  });
}

/** Initial market binding: the owner can request it only after a trusted policy check. */
export function assignSellerVerificationMarket(input: unknown, deps: Dependencies = {}) {
  const parsed = assignmentSchema.safeParse(input);
  if (!parsed.success) return Promise.resolve({ ok: false as const, code: "invalid" as const });
  const command = parsed.data;
  return transact(deps, async (actor, session) => {
    const { applicationId, market, expectedUpdatedAt } = command;
    const app = await SellerApplication.findOne({ _id: applicationId, userId: actor.userId })
      .select({ status: 1, sellerType: 1, updatedAt: 1 }).session(session).lean();
    if (!app) throw new Denied("not_found");
    const sellerType = verificationSellerType.safeParse(app.sellerType);
    if (!sellerType.success || !(app.updatedAt instanceof Date) || !Number.isFinite(app.updatedAt.getTime()))
      throw new Denied("configuration");
    if (app.status !== "draft" || app.updatedAt.toISOString() !== expectedUpdatedAt) throw new Denied("conflict");
    await approval(deps, { kind: "assign", command, sellerType: sellerType.data }, actor, session);
    if (await SellerVerificationCase.exists({ applicationId }).session(session)) throw new Denied("conflict");
    const scope = { market, sellerType: sellerType.data };
    const head = await SellerVerificationPolicyHead.findOne(scope).session(session).lean();
    if (!head) throw new Denied("configuration");
    const now = new Date();
    const policy = await loadVersion(scope, head.policyId, now, session);
    await validateAgreements(policy.contents, now, session);
    const touched = await SellerApplication.updateOne(
      { _id: applicationId, userId: actor.userId, status: "draft", sellerType: sellerType.data, updatedAt: app.updatedAt },
      { $set: { verificationWriteToken: randomUUID() } }, { session, timestamps: false },
    );
    if (touched.modifiedCount !== 1) throw new Denied("conflict");
    const fenced = await SellerVerificationPolicyHead.updateOne(
      { _id: head._id, policyId: policy.id }, { $set: { verificationWriteToken: randomUUID() } },
      { session, timestamps: false },
    );
    if (fenced.modifiedCount !== 1) throw new Denied("conflict");
    const [record] = await SellerVerificationCase.create([{ applicationId, market }], { session });
    await appendAudit(actor, "seller.verification.market_assigned", record._id.toString(), "seller_application", applicationId, session);
    return { market, policyId: policy.id };
  });
}
