import "server-only";

import { randomUUID } from "node:crypto";
import type { ClientSession } from "mongoose";
import { z } from "zod";
import { fenceActiveSession, parseSessionIdentity, readActiveSession, resolveSessionIdentity, type SessionIdentity, type SessionIdentityResolver } from "../auth/session-authority";
import { fenceActiveGrant } from "../auth/transactional-authorization";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";
import { SellerApplication } from "../models/seller-application";
import {
  SellerAgreementAcceptance, SellerAgreementVersion, SellerEvidence, SellerEvidenceEvent, SellerVerificationCase,
  SellerVerificationPolicy, SellerVerificationPolicyHead,
} from "../models/seller-verification";
import { createSellerApplicationServiceRepository, readSellerOnboardingProgressWith } from "./seller-application-service";
import {
  agreementVersionContents, verificationDigest, verificationId, verificationKey, verificationMarket,
  verificationPolicyContents, verificationRevision, verificationSellerType,
} from "./seller-verification-policy";

type Denial = "invalid" | "unauthenticated" | "forbidden" | "not_found" | "conflict" | "configuration" | "unavailable";
type Result<T extends object> = ({ ok: true } & T) | { ok: false; code: Denial };

class VerificationDenied extends Error {
  constructor(readonly code: Denial) { super(code); }
}

const command = z.strictObject({ applicationId: verificationId, policyId: verificationId });
const evidenceCommand = command.extend({
  requirementKey: verificationKey, contentDigest: verificationDigest, expectedRevision: verificationRevision.nullable(),
});
const reviewCommand = command.extend({
  requirementKey: verificationKey, expectedRevision: verificationRevision,
  status: z.enum(["verified", "needs_information", "rejected"]),
  validUntil: z.iso.datetime({ precision: 3 }).nullable(),
});
const acceptanceCommand = command.extend({ key: verificationKey, version: verificationRevision, contentDigest: verificationDigest });
const applicantWritable = ["draft", "submitted", "needsInformation"];
const applicationStates = z.enum(["draft", "submitted", "underReview", "needsInformation", "approved", "rejected", "withdrawn"]);
const storedEvidence = z.object({
  revision: verificationRevision, contentDigest: verificationDigest, submittedAt: z.date(), validUntil: z.date().nullable(),
  status: z.enum(["pending", "verified", "needs_information", "rejected"]),
}).refine(item => item.validUntil === null ||
  (item.status === "verified" && item.validUntil > item.submittedAt));

type Dependencies = {
  resolveSession?: SessionIdentityResolver;
  repository?: Pick<ReturnType<typeof createSellerApplicationServiceRepository>, "connect" | "runTransaction">;
};
type ActorMode = "read" | "applicant" | "reviewer" | "review_read";

async function withVerification<T extends object>(
  input: unknown,
  mode: ActorMode,
  deps: Dependencies,
  work: (context: { session: ClientSession; actor: SessionIdentity; applicationId: string; ownerId: string; status: string; sellerType: string }) => Promise<T>,
): Promise<Result<T>> {
  const applicationId = verificationId.safeParse(input);
  if (!applicationId.success) return { ok: false, code: "invalid" };
  try {
    const actor = parseSessionIdentity(await (deps.resolveSession ?? resolveSessionIdentity)());
    if (!actor) return { ok: false, code: "unauthenticated" };
    const repo = deps.repository ?? createSellerApplicationServiceRepository();
    await repo.connect();
    return await repo.runTransaction(async session => {
      const isRead = mode === "read" || mode === "review_read";
      const check = isRead ? readActiveSession : fenceActiveSession;
      if (!await check(actor.userId, session, actor.sessionId)) throw new VerificationDenied("forbidden");
      if (mode === "reviewer" &&
          (await fenceActiveGrant(actor.userId, { role: "admin", scopeId: null }, session)).length !== 1) {
        throw new VerificationDenied("forbidden");
      }
      if (mode === "review_read" && !await AccessGrant.exists({
        userId: actor.userId, role: "admin", status: "active", scopeId: null,
        $expr: { $and: [
          { $eq: ["$role", "admin"] },
          { $eq: ["$status", "active"] },
          { $eq: [{ $type: "$scopeId" }, "null"] },
        ] },
      }).session(session)) throw new VerificationDenied("forbidden");
      const filter = {
        _id: applicationId.data,
        ...(mode === "reviewer" || mode === "review_read" ? {} : { userId: actor.userId }),
      };
      const app = await SellerApplication.findOne(filter).select({ userId: 1, status: 1, sellerType: 1, submittedAt: 1 }).session(session).lean();
      if (!app) throw new VerificationDenied("not_found");
      const status = applicationStates.parse(app.status);
      // Match the administrator queue's submitted-only visibility boundary.
      if ((mode === "review_read" || mode === "reviewer") && status === "draft")
        throw new VerificationDenied("not_found");
      if ((mode === "review_read" || mode === "reviewer") &&
          (!(app.submittedAt instanceof Date) || !Number.isFinite(app.submittedAt.getTime())))
        throw new VerificationDenied("configuration");
      const ownerId = verificationId.parse(app.userId.toString());
      if (mode === "reviewer" && ownerId === actor.userId) throw new VerificationDenied("forbidden");
      if (!isRead) {
        if (mode === "reviewer" ? status !== "underReview" : !applicantWritable.includes(status)) {
          throw new VerificationDenied("conflict");
        }
        const touched = await SellerApplication.updateOne({ ...filter, status, sellerType: app.sellerType },
          { $set: { verificationWriteToken: randomUUID() } }, { session, timestamps: false });
        if (touched.modifiedCount !== 1) throw new VerificationDenied("conflict");
      }
      return { ...await work({ session, actor, applicationId: applicationId.data, ownerId, status,
        sellerType: verificationSellerType.parse(app.sellerType) }), ok: true };
    });
  } catch (error) {
    if (error instanceof VerificationDenied) return { ok: false, code: error.code };
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      return { ok: false, code: "conflict" };
    }
    return { ok: false, code: "unavailable" };
  }
}

async function loadPolicy(applicationId: string, sellerType: string, session: ClientSession, expectedPolicy?: string) {
  const applicationCase = await SellerVerificationCase.findOne({ applicationId }).session(session).lean();
  const market = verificationMarket.safeParse(applicationCase?.market);
  if (!market.success) throw new VerificationDenied("configuration");
  const filter = { market: market.data, sellerType };
  const head = await SellerVerificationPolicyHead.findOne(filter).session(session).lean();
  if (!head) throw new VerificationDenied("configuration");
  const policyId = verificationId.safeParse(head.policyId?.toString());
  if (!policyId.success) throw new VerificationDenied("configuration");
  if (expectedPolicy) {
    if (policyId.data !== expectedPolicy) throw new VerificationDenied("conflict");
    const touched = await SellerVerificationPolicyHead.updateOne({ _id: head._id, policyId: policyId.data },
      { $set: { verificationWriteToken: randomUUID() } }, { session, timestamps: false });
    if (touched.modifiedCount !== 1) throw new VerificationDenied("conflict");
  }
  const policy = await SellerVerificationPolicy.findOne({ ...filter, _id: policyId.data }).session(session).lean();
  const now = new Date();
  const contents = verificationPolicyContents.safeParse(policy);
  if (!contents.success || !verificationRevision.safeParse(policy?.version).success ||
      !(policy?.effectiveAt instanceof Date) || !Number.isFinite(policy.effectiveAt.getTime()) || policy.effectiveAt > now) {
    throw new VerificationDenied("configuration");
  }
  return { ...contents.data, policyId: policyId.data, market: market.data,
    version: verificationRevision.parse(policy?.version), now };
}

async function readAgreement(key: string, version: number, now: Date, session: ClientSession) {
  const doc = await SellerAgreementVersion.findOne({ key, version }).session(session).lean();
  const result = agreementVersionContents.safeParse(doc);
  if (!doc || !result.success || result.data.effectiveAt > now) throw new VerificationDenied("configuration");
  return { ...result.data, id: doc._id.toString() };
}

async function appendAudit(actor: SessionIdentity, applicationId: string, targetId: string, action: string, session: ClientSession) {
  await AuditEvent.create([{
    actorType: "user", actorUserId: actor.userId, action, outcome: "success",
    targetType: "seller_verification", targetId, scopeType: "seller_application", scopeId: applicationId,
    requestId: randomUUID(),
  }], { session });
}

async function appendEvidenceEvent(
  record: { _id: unknown; revision: number; contentDigest: string; status: string; validUntil: Date | null },
  actor: SessionIdentity, now: Date, session: ClientSession,
) {
  await SellerEvidenceEvent.create([{
    evidenceId: record._id, revision: record.revision, status: record.status,
    contentDigest: verificationDigest.parse(record.contentDigest), validUntil: record.validUntil,
    actorId: actor.userId, occurredAt: now,
  }], { session });
}

/** Internal metadata command. It stores a digest, never document contents or locations. */
export async function submitSellerEvidence(input: unknown, deps: Dependencies = {}) {
  const parsed = evidenceCommand.safeParse(input);
  if (!parsed.success) return { ok: false as const, code: "invalid" as const };
  const { applicationId, policyId, requirementKey, contentDigest, expectedRevision } = parsed.data;
  return withVerification(applicationId, "applicant", deps, async ({ session, actor, sellerType }) => {
    const policy = await loadPolicy(applicationId, sellerType, session, policyId);
    if (!policy.requirements.some(item => item.key === requirementKey)) throw new VerificationDenied("invalid");
    const key = { applicationId, policyId, requirementKey };
    const fields = { contentDigest, submittedAt: policy.now, status: "pending", validUntil: null };
    if (expectedRevision === null) {
      const [record] = await SellerEvidence.create([{ ...key, ...fields, revision: 1 }], { session });
      await appendEvidenceEvent(record, actor, policy.now, session);
      await appendAudit(actor, applicationId, record._id.toString(), "seller.evidence.submitted", session);
      return { revision: 1 };
    }
    if (expectedRevision >= Number.MAX_SAFE_INTEGER) throw new VerificationDenied("conflict");
    const record = await SellerEvidence.findOneAndUpdate({
      ...key, revision: expectedRevision, contentDigest: { $ne: contentDigest },
    }, { $set: { ...fields, revision: expectedRevision + 1 } }, { session, returnDocument: "after", runValidators: true }).select("+contentDigest");
    if (!record) throw new VerificationDenied("conflict");
    await appendEvidenceEvent(record, actor, policy.now, session);
    await appendAudit(actor, applicationId, record._id.toString(), "seller.evidence.replaced", session);
    return { revision: expectedRevision + 1 };
  });
}

export async function reviewSellerEvidence(input: unknown, deps: Dependencies = {}) {
  const parsed = reviewCommand.safeParse(input);
  if (!parsed.success) return { ok: false as const, code: "invalid" as const };
  const { applicationId, policyId, requirementKey, expectedRevision, status } = parsed.data;
  const validUntil = parsed.data.validUntil ? new Date(parsed.data.validUntil) : null;
  return withVerification(applicationId, "reviewer", deps, async ({ session, actor, sellerType }) => {
    const policy = await loadPolicy(applicationId, sellerType, session, policyId);
    if (!policy.requirements.some(item => item.key === requirementKey) ||
        (validUntil && (status !== "verified" || validUntil <= policy.now))) throw new VerificationDenied("invalid");
    const record = await SellerEvidence.findOneAndUpdate({
      applicationId, policyId, requirementKey, revision: expectedRevision, status: "pending",
      ...(validUntil ? { submittedAt: { $lt: validUntil } } : {}),
    }, { $set: { status, validUntil } }, { session, returnDocument: "after", runValidators: true }).select("+contentDigest");
    if (!record) throw new VerificationDenied("conflict");
    await appendEvidenceEvent(record, actor, policy.now, session);
    await appendAudit(actor, applicationId, record._id.toString(), `seller.evidence.${status}`, session);
    return { status };
  });
}

/** For the current application owner only. Delegated signers require a separate authorization policy. */
export async function acceptSellerAgreement(input: unknown, deps: Dependencies = {}) {
  const parsed = acceptanceCommand.safeParse(input);
  if (!parsed.success) return { ok: false as const, code: "invalid" as const };
  const { applicationId, policyId, key, version, contentDigest } = parsed.data;
  return withVerification(applicationId, "applicant", deps, async ({ session, actor, sellerType }) => {
    const policy = await loadPolicy(applicationId, sellerType, session, policyId);
    if (!policy.agreements.some(item => item.key === key && item.version === version)) throw new VerificationDenied("conflict");
    const agreement = await readAgreement(key, version, policy.now, session);
    if (agreement.contentDigest !== contentDigest) throw new VerificationDenied("conflict");
    const [record] = await SellerAgreementAcceptance.create([{
      applicationId, policyId, agreementVersionId: agreement.id, key, version, contentDigest,
      signerId: actor.userId, acceptedAt: policy.now,
    }], { session });
    await appendAudit(actor, applicationId, record._id.toString(), "seller.agreement.accepted", session);
    return { version, acceptedAt: policy.now.toISOString() };
  });
}

export function readSellerVerificationProgress(applicationId: unknown, deps: Dependencies = {}) {
  return evaluateSellerVerification(applicationId, deps, "read");
}

/** Internal reviewer view. This result cannot create an approval or a grant. */
export function evaluateSellerEligibility(applicationId: unknown, deps: Dependencies = {}) {
  return evaluateSellerVerification(applicationId, deps, "review_read");
}

function evaluateSellerVerification(applicationId: unknown, deps: Dependencies, mode: "read" | "review_read") {
  return withVerification(applicationId, mode, deps, evaluateVerificationSnapshot);
}

async function evaluateVerificationSnapshot({ session, ownerId, sellerType, status, applicationId }: {
  session: ClientSession; ownerId: string; sellerType: string; status: string; applicationId: string;
}) {
    const policy = await loadPolicy(applicationId, sellerType, session);
    const records = await SellerEvidence.find({ applicationId, policyId: policy.policyId,
      requirementKey: { $in: policy.requirements.map(item => item.key) } }).select("+contentDigest")
      .maxTimeMS(2500).session(session).lean();
    const byKey = new Map(records.map(item => [item.requirementKey, storedEvidence.parse(item)] as const));
    const requirements = policy.requirements.map(item => {
      const record = byKey.get(item.key);
      const state = record?.validUntil && record.validUntil <= policy.now ? "expired" as const : (record?.status ?? "missing" as const);
      return { ...item, state };
    });
    const agreements = [];
    for (const item of policy.agreements) {
      const current = await readAgreement(item.key, item.version, policy.now, session);
      const acceptance = await SellerAgreementAcceptance.findOne({ applicationId, key: item.key,
        version: { $gte: current.reacceptFrom, $lte: item.version }, signerId: ownerId,
      }).sort({ version: -1 }).select("+contentDigest").session(session).lean();
      let accepted = false;
      if (acceptance) {
        const historical = acceptance.version === item.version ? current : await readAgreement(item.key, acceptance.version, policy.now, session);
        if (acceptance.agreementVersionId?.toString() !== historical.id ||
            acceptance.contentDigest !== historical.contentDigest ||
            !(acceptance.acceptedAt instanceof Date) || !Number.isFinite(acceptance.acceptedAt.getTime()) ||
            acceptance.acceptedAt < historical.effectiveAt || acceptance.acceptedAt > policy.now) {
          throw new VerificationDenied("configuration");
        }
        // Verify the immutable policy under which consent was actually recorded.
        const acceptedPolicyId = verificationId.safeParse(acceptance.policyId?.toString());
        if (!acceptedPolicyId.success) throw new VerificationDenied("configuration");
        const previousPolicy = await SellerVerificationPolicy.findById(acceptedPolicyId.data).session(session).lean();
        const previousContents = verificationPolicyContents.safeParse(previousPolicy);
        const previousVersion = verificationRevision.safeParse(previousPolicy?.version);
        const previousMarket = verificationMarket.safeParse(previousPolicy?.market);
        const previousType = verificationSellerType.safeParse(previousPolicy?.sellerType);
        if (!previousContents.success || !previousVersion.success || !previousMarket.success ||
            !previousType.success || !(previousPolicy?.effectiveAt instanceof Date) ||
            !Number.isFinite(previousPolicy.effectiveAt.getTime()) ||
            previousPolicy.effectiveAt > acceptance.acceptedAt ||
            !previousContents.data.agreements.some(entry =>
              entry.key === item.key && entry.version === acceptance.version)) {
          throw new VerificationDenied("configuration");
        }
        // Carry-forward is permitted only within the same market/entity scope
        // and never from a policy newer than the current head.
        accepted = previousMarket.data === policy.market && previousType.data === sellerType &&
          previousVersion.data <= policy.version;
      }
      agreements.push({ ...item, accepted });
    }
    const blockers = [
      ...(status !== "underReview" ? ["application_state"] as const : []),
      ...(requirements.some(item => item.required && item.state !== "verified") ? ["evidence_incomplete"] as const : []),
      ...(agreements.some(item => item.required && !item.accepted) ? ["agreement_incomplete"] as const : []),
    ];
    return {
      applicationId, policyId: policy.policyId, requirements, agreements,
      requirementsMet: blockers.length === 0,
      eligible: false as const,
      blockers: [...blockers, "operational_prerequisites" as const],
    };
}

/** Applicant-facing overview: lifecycle, history and verification use the same owner snapshot. */
export function readSellerOnboardingOverview(
  dependencies: Parameters<typeof readSellerOnboardingProgressWith>[1] = {},
) {
  return readSellerOnboardingProgressWith(async (application, session, ownerId) => {
    if (!application) return undefined;
    try {
      const verification = await evaluateVerificationSnapshot({
        session, ownerId, applicationId: application.applicationId,
        sellerType: application.sellerType, status: application.status,
      });
      return { ...verification, ok: true as const };
    } catch (error) {
      // Missing/invalid policy is an expected configuration state. Other failures
      // must reach the transaction boundary, including retryable database errors.
      if (error instanceof VerificationDenied && error.code === "configuration")
        return { ok: false as const, code: "configuration" as const };
      throw error;
    }
  }, dependencies);
}
