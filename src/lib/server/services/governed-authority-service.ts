import "server-only";

import { createHash, randomUUID } from "node:crypto";
import { Types, type ClientSession } from "mongoose";
import { z } from "zod";
import { exactPlatformGrantShape } from "../auth/authorization-policy";
import { isBoundAccountSessionActive } from "../auth/account-session-authority";
import { consumeAdminStepUpProof } from "../auth/admin-step-up-proof";
import { getAuthMethodReadiness } from "../auth/auth-method-readiness";
import {
  sellerVerificationApprovalRevocationSchema, sellerVerificationApprovalSchema, sellerVerificationPolicySchema,
} from "../auth/seller-verification-policy";
import { AccessGrant } from "../models/access-grant";
import { AccountSession } from "../models/account-session";
import { AuditEvent } from "../models/audit-event";
import { AuthIdentity } from "../models/auth-identity";
import { AuthMethodSettings } from "../models/auth-method-settings";
import { SellerVerificationPolicyApprovalRevocation } from "../models/seller-verification-policy";
import { UserAccount } from "../models/user-account";
import { advancePlatformAuthorityFence, advanceSellerApprovalFence } from "./seller-approval-fence";
import { createPublicationRepository } from "./seller-verification-publication-service";
import { verificationWorkspaceEnabled } from "./seller-test-verification-workspace";

const id = z.string().regex(/^[a-f0-9]{24}$/);
const hash = z.string().regex(/^[a-f0-9]{64}$/);
const revision = z.number().int().nonnegative();
const stamp = z.iso.datetime({ precision: 3 });
const reason = z.enum(["securityIncident", "accessNoLongerRequired", "governanceDecisionInvalidated", "accountPolicyViolation"]);
const commandBase = z.strictObject({ evidenceId: id });

const accountCommand = commandBase.extend({ userId: id, expectedRevision: revision, reasonCode: reason });
const commandSchema = z.discriminatedUnion("action", [
  accountCommand.extend({ action: z.literal("account.suspend") }),
  accountCommand.extend({ action: z.literal("account.sessions.revoke") }),
  accountCommand.extend({ action: z.literal("account.session.revoke"), sessionHash: hash }),
  commandBase.extend({
    action: z.literal("platform.grant.revoke"), grantId: id, userId: id, role: z.enum(["admin", "support"]),
    scopeId: z.null(), expectedGrantedAt: stamp, reasonCode: reason,
  }),
  commandBase.extend({
    action: z.literal("seller.verification.approval.revoke"), approvalRecordId: id, policyId: id,
    revisionId: id, policyRevision: z.number().int().positive(),
    reasonCode: sellerVerificationApprovalRevocationSchema.shape.reasonCode,
  }),
]);

const actorSession = z.object({ userId: id, sessionId: hash, epoch: revision });
type Command = z.infer<typeof commandSchema>;
type Failure = "invalid" | "unauthenticated" | "forbidden" | "conflict" | "recovery_required" | "unavailable";

class Denied extends Error {
  constructor(readonly code: Failure) { super(code); }
}


export function digestGovernedAuthorityCommand(input: unknown): string | null {
  const parsed = commandSchema.safeParse(input);
  return parsed.success ? createHash("sha256")
    .update(JSON.stringify(["manticore-governed-authority.v1", parsed.data])).digest("hex") : null;
}

async function resolveSession() {
  const { auth } = await import("../../../auth");
  const result = await auth();
  const binding = result as { manticoreSessionId?: unknown; manticoreSessionEpoch?: unknown } | null;
  return { userId: result?.user?.id, sessionId: binding?.manticoreSessionId, epoch: binding?.manticoreSessionEpoch };
}

async function isPlatformAdministrator(userId: string | Types.ObjectId, session: ClientSession) {
  return Boolean(await UserAccount.exists({ _id: userId, $expr: { $eq: ["$status", "active"] } }).session(session) &&
    await AccessGrant.exists({ userId, role: "admin", status: "active", ...exactPlatformGrantShape }).session(session));
}

async function requireSurvivingRecovery(excludedUser: string, session: ClientSession) {
  const readyProviders = getAuthMethodReadiness().filter(method => method.canEnable &&
    (method.methodId === "google" || method.methodId === "apple")).map(method => method.methodId);
  if (readyProviders.length === 0) throw new Denied("recovery_required");
  const settings = await AuthMethodSettings.findOne({ key: "primary" }).select({ methods: 1 }).session(session).lean();
  const methods = z.array(z.object({ methodId: z.string(), enabled: z.boolean() })).safeParse(settings?.methods);
  const available = methods.success
    ? readyProviders.filter(provider => methods.data.some(method => method.methodId === provider && method.enabled))
    : [];
  if (available.length === 0) throw new Denied("recovery_required");
  const survivor = await AccessGrant.aggregate([
    { $match: { userId: { $ne: new Types.ObjectId(excludedUser) }, role: "admin", status: "active", ...exactPlatformGrantShape } },
    { $lookup: { from: UserAccount.collection.name, localField: "userId", foreignField: "_id", as: "account" } },
    { $match: { account: { $elemMatch: { status: "active", emailVerified: { $type: "date", $lte: new Date() } } } } },
    { $lookup: { from: AuthIdentity.collection.name, localField: "userId", foreignField: "userId", as: "identity" } },
    { $match: { identity: { $elemMatch: { provider: { $in: available } } } } },
    { $limit: 1 },
  ]).session(session);
  if (survivor.length !== 1) throw new Denied("recovery_required");
}

async function changeAccount(
  command: Extract<Command, { action: "account.suspend" | "account.sessions.revoke" | "account.session.revoke" }>,
  actor: string, now: Date, session: ClientSession,
) {
  const platformGrant = await AccessGrant.findOne({
    userId: command.userId, role: "admin", status: "active", ...exactPlatformGrantShape,
  }).select({ grantOrigin: 1 }).session(session).lean();
  if (platformGrant?.grantOrigin === "first-admin-bootstrap") throw new Denied("recovery_required");
  if (platformGrant) await requireSurvivingRecovery(command.userId, session);

  const account = await UserAccount.findOne({ _id: command.userId, $expr: { $eq: ["$status", "active"] } })
    .select({ sessionEpoch: 1, authorityRevision: 1 }).session(session).lean();
  if (!account) throw new Denied("conflict");
  const currentRevision = revision.parse(account.authorityRevision === undefined ? 0 : account.authorityRevision);
  const epoch = revision.parse(account.sessionEpoch === undefined ? 0 : account.sessionEpoch);
  if (currentRevision !== command.expectedRevision) throw new Denied("conflict");
  const nextRevision = revision.parse(currentRevision + 1);

  const matched = await UserAccount.updateOne({
    _id: account._id, status: "active",
    authorityRevision: account.authorityRevision === undefined ? { $exists: false } : currentRevision,
    sessionEpoch: account.sessionEpoch === undefined ? { $exists: false } : epoch,
  }, { $set: {
    authorityRevision: nextRevision,
    ...(command.action === "account.session.revoke" ? {} : { sessionEpoch: revision.parse(epoch + 1) }),
    ...(command.action === "account.suspend" ? { status: "suspended" } : {}),
  } }, { session, runValidators: true });
  if (matched.modifiedCount !== 1) throw new Denied("conflict");

  if (command.action === "account.session.revoke") {
    const result = await AccountSession.updateOne({
      _id: command.sessionHash, userId: account._id, epoch,
      issuedAt: { $lte: now }, expiresAt: { $gt: now }, revokedAt: { $type: 10 }, revokedBy: { $type: 10 },
    }, { $set: { revokedAt: now, revokedBy: actor } }, { session, runValidators: true });
    if (result.modifiedCount !== 1) throw new Denied("conflict");
    return { targetType: "account_session", targetId: command.sessionHash, changedFields: ["revokedAt", "revokedBy", "authorityRevision"] };
  }
  return {
    targetType: "user_account", targetId: command.userId,
    changedFields: command.action === "account.suspend" ? ["status", "sessionEpoch", "authorityRevision"] : ["sessionEpoch", "authorityRevision"],
  };
}

async function revokeGrant(command: Extract<Command, { action: "platform.grant.revoke" }>, actor: string, now: Date, session: ClientSession) {
  const filter = {
    _id: command.grantId, userId: command.userId, role: command.role, status: "active",
    grantedAt: new Date(command.expectedGrantedAt), revokedBy: { $type: 10 }, revokedAt: { $type: 10 },
    ...exactPlatformGrantShape,
  };
  const grant = await AccessGrant.findOne(filter).select({ grantOrigin: 1 }).session(session).lean();
  if (!grant) throw new Denied("conflict");
  if (grant.grantOrigin === "first-admin-bootstrap") throw new Denied("recovery_required");
  if (command.role === "admin") await requireSurvivingRecovery(command.userId, session);

  const result = await AccessGrant.updateOne(filter, {
    $set: { status: "revoked", revokedBy: actor, revokedAt: now },
  }, { session, runValidators: true });
  if (result.modifiedCount !== 1) throw new Denied("conflict");
  return { targetType: "access_grant", targetId: command.grantId, changedFields: ["status", "revokedBy", "revokedAt"] };
}

async function revokePolicyApproval(
  command: Extract<Command, { action: "seller.verification.approval.revoke" }>,
  actor: string, evidenceActor: string, now: Date, session: ClientSession,
) {
  const repository = createPublicationRepository();
  const approval = sellerVerificationApprovalSchema.safeParse(await repository.findApproval(command.approvalRecordId, session));
  if (!approval.success || approval.data.approvalRecordId !== command.approvalRecordId ||
      approval.data.policyId !== command.policyId || approval.data.revisionId !== command.revisionId ||
      approval.data.policyRevision !== command.policyRevision || approval.data.approvedAt > now.toISOString()) {
    throw new Denied("conflict");
  }
  const candidate = z.object({
    revisionId: id, authorUserId: id, policy: sellerVerificationPolicySchema,
  }).safeParse(await repository.findCandidate(command.revisionId, session));
  if (!candidate.success || candidate.data.revisionId !== command.revisionId ||
      candidate.data.policy.policyId !== command.policyId || candidate.data.policy.policyRevision !== command.policyRevision ||
      candidate.data.policy.marketId !== approval.data.marketId || candidate.data.policy.sellerType !== approval.data.sellerType) {
    throw new Denied("conflict");
  }
  if ([approval.data.approvedBy, candidate.data.authorUserId].some(userId => userId === actor || userId === evidenceActor)) {
    throw new Denied("forbidden");
  }
  if (await repository.findRevocation(command.approvalRecordId, session)) throw new Denied("conflict");

  await advanceSellerApprovalFence(approval.data, session);
  await SellerVerificationPolicyApprovalRevocation.create([{
    approvalRecordId: command.approvalRecordId, revokedBy: actor, recordedAt: now, reasonCode: command.reasonCode,
  }], { session });
  return { targetType: "seller_verification_approval", targetId: command.approvalRecordId, changedFields: ["revokedBy", "recordedAt", "reasonCode"] };
}

/**
 * Internal isolated writer. Evidence must already exist as an attributable
 * immutable authority-decision audit record bound to the exact command digest.
 * No HTTP route or issuer for these proof/decision records is installed.
 */
export async function executeGovernedAuthorityCommand(input: unknown, rawProof: unknown,
  dependencies: { resolveSession?: () => Promise<unknown> } = {},
): Promise<{ ok: true } | { ok: false; code: Failure }> {
  const command = commandSchema.safeParse(input);
  const proof = hash.safeParse(rawProof);
  if (!command.success || !proof.success) return { ok: false, code: "invalid" };
  try {
    if (!await verificationWorkspaceEnabled()) return { ok: false, code: "unavailable" };
    const bound = actorSession.safeParse(await (dependencies.resolveSession ?? resolveSession)());
    if (!bound.success) return { ok: false, code: "unauthenticated" };
    const { userId: actor, sessionId, epoch } = bound.data;
    const data = command.data;
    const commandDigest = digestGovernedAuthorityCommand(data);
    if (!commandDigest || ("userId" in data && data.userId === actor)) return { ok: false, code: "forbidden" };

    const { connectToDatabase } = await import("../db");
    const database = await connectToDatabase();
    return await database.connection.transaction(async session => {
      await advancePlatformAuthorityFence(session);
      if (!await isBoundAccountSessionActive(actor, sessionId, epoch, session) ||
          !await isPlatformAdministrator(actor, session)) throw new Denied("forbidden");

      const scopeId = "policyId" in data ? data.policyId : data.userId;
      const evidence = await AuditEvent.findOne({
        _id: data.evidenceId, action: "authority.decision.recorded", actorType: "user",
        targetType: "authority_command", targetId: commandDigest, scopeType: "authority_target", scopeId,
        outcome: "success", createdAt: { $lte: new Date() },
      }).select({ actorUserId: 1, reason: 1 }).session(session).lean();
      if (!(evidence?.actorUserId instanceof Types.ObjectId) || !evidence.reason ||
          evidence.actorUserId.equals(actor) || ("userId" in data && evidence.actorUserId.equals(data.userId)) ||
          !await isPlatformAdministrator(evidence.actorUserId, session)) throw new Denied("forbidden");

      if (!await consumeAdminStepUpProof({
        proof: proof.data, actorId: actor, sessionId, action: data.action, commandDigest,
      }, session)) throw new Denied("forbidden");

      const now = new Date();
      const changed = data.action === "seller.verification.approval.revoke"
        ? await revokePolicyApproval(data, actor, evidence.actorUserId.toHexString(), now, session)
        : data.action === "platform.grant.revoke"
          ? await revokeGrant(data, actor, now, session)
          : await changeAccount(data, actor, now, session);
      await AuditEvent.create([{
        actorType: "user", actorUserId: actor, action: data.action, ...changed, outcome: "success",
        scopeType: "authority_evidence", scopeId: data.evidenceId,
        reason: "Governed decision " + data.reasonCode, requestId: randomUUID(),
      }], { session });
      return { ok: true as const };
    });
  } catch (error) {
    if (error instanceof Denied) return { ok: false, code: error.code };
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return { ok: false, code: "conflict" };
    }
    return { ok: false, code: "unavailable" };
  }
}
