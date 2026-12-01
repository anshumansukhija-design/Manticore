import "server-only";

import mongoose, { type ClientSession } from "mongoose";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { fenceActiveGrant } from "../auth/transactional-authorization";
import { SellerApplication } from "../models/seller-application";
import { fenceActiveSession, parseSessionIdentity, readActiveSession, resolveSessionIdentity, type SessionIdentityResolver } from "../auth/session-authority";
import { AuditEvent } from "../models/audit-event";
import { AccessGrant } from "../models/access-grant";
import { canAccessPlatformRole, type TrustedAccessGrant } from "../auth/authorization-policy";
import { buildSellerApplicationSubmissionCommand, type SellerApplicationSubmissionCommand } from "../auth/seller-application-submission-command";
import { canTransitionSellerApplication } from "../auth/seller-application-policy";
import { sellerApplicationInputSchema } from "../auth/seller-application-input";

const objectId = z.string().regex(/^[a-f0-9]{24}$/i).transform((id) => id.toLowerCase());
const isoTimestamp = z.string().refine((value) => {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value;
});
const inputSchema = sellerApplicationInputSchema.extend({
  applicationId: objectId,
  expectedUpdatedAt: isoTimestamp,
}).strict();

type Failure = "unauthenticated" | "forbidden" | "not_found" | "invalid" | "conflict" | "unavailable";
export type SellerApplicationSubmissionResult =
  | { ok: true; applicationId: string; status: "submitted"; updatedAt: string }
  | { ok: false; code: Failure };

type Snapshot = { id: string; userId: string; status: string; updatedAt: Date };
type SubmissionWrite = {
  snapshot: Snapshot;
  command: SellerApplicationSubmissionCommand;
  updatedAt: Date;
};
export interface SellerApplicationServiceRepository {
  connect(): Promise<void>;
  runTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T>;
  findAccountStatus(userId: string, session: ClientSession, binding: string): Promise<string | null>;
  findOwnedApplication(applicationId: string, userId: string, session: ClientSession): Promise<Snapshot | null>;
  compareAndSet(input: SubmissionWrite, session: ClientSession): Promise<boolean>;
  appendSubmissionAudit(input: { applicationId: string; userId: string; requestId: string }, session: ClientSession): Promise<void>;
}
class SubmissionDenied extends Error {
  constructor(readonly code: Failure) { super(code); }
}

/** Internal server operation. No request-provided identity, role, reviewer or grant is trusted. */
export async function submitSellerApplication(
  input: unknown,
  dependencies: {
    repository?: SellerApplicationServiceRepository;
    resolveSession?: SessionIdentityResolver;
    now?: () => Date;
  } = {},
): Promise<SellerApplicationSubmissionResult> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  try {
    const actor = parseSessionIdentity(await (dependencies.resolveSession ?? resolveSessionIdentity)());
    if (!actor) return { ok: false, code: "unauthenticated" };
    const { userId } = actor;
    const repository = dependencies.repository ?? createSellerApplicationServiceRepository();
    const requestId = randomUUID();
    await repository.connect();
    return await repository.runTransaction<SellerApplicationSubmissionResult>(async (session) => {
      const accountStatus = await repository.findAccountStatus(userId, session, actor.sessionId);
      if (accountStatus !== "active") throw new SubmissionDenied("forbidden");
      const current = await repository.findOwnedApplication(parsed.data.applicationId, userId, session);
      // Identical result for nonexistent and other applicants' records.
      if (!current || current.id !== parsed.data.applicationId || current.userId !== userId) {
        throw new SubmissionDenied("not_found");
      }
      if (!(current.updatedAt instanceof Date) || !Number.isFinite(current.updatedAt.getTime())) {
        throw new Error("Invalid application concurrency token");
      }
      if (current.updatedAt.toISOString() !== parsed.data.expectedUpdatedAt) throw new SubmissionDenied("conflict");
      if (!canTransitionSellerApplication({
        accountStatus, actorType: "applicant", actorUserId: userId, applicantUserId: current.userId,
        currentStatus: current.status, nextStatus: "submitted",
      })) throw new SubmissionDenied("conflict");
      const clock = (dependencies.now ?? (() => new Date()))();
      if (!(clock instanceof Date) || !Number.isFinite(clock.getTime())) throw new Error("Invalid server time");
      const updatedAt = new Date(Math.max(clock.getTime(), current.updatedAt.getTime() + 1));
      if (!Number.isFinite(updatedAt.getTime())) throw new Error("Invalid next concurrency token");
      const command = buildSellerApplicationSubmissionCommand({
        currentStatus: current.status,
        applicantInput: { businessName: parsed.data.businessName, sellerType: parsed.data.sellerType },
        submittedAt: clock,
      });
      if (!command) throw new SubmissionDenied("invalid");
      if (!await repository.compareAndSet({ snapshot: current, command, updatedAt }, session)) {
        throw new SubmissionDenied("conflict");
      }
      await repository.appendSubmissionAudit({ applicationId: current.id, userId, requestId }, session);
      return { ok: true, applicationId: current.id, status: "submitted", updatedAt: updatedAt.toISOString() };
    });
  } catch (error) {
    return { ok: false, code: error instanceof SubmissionDenied ? error.code : "unavailable" };
  }
}

const transactionRepository: Pick<SellerApplicationServiceRepository, "connect" | "runTransaction"> = {
  async connect() {
    const { connectToDatabase } = await import("../db");
    await connectToDatabase();
  },
  async runTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T> {
    const session = await mongoose.startSession();
    try {
      let result: T | undefined;
      await session.withTransaction(async () => { result = await work(session); }, { readConcern: { level: "snapshot" } });
      if (result === undefined) throw new Error("Transaction returned no result");
      return result;
    } finally { await session.endSession(); }
  },
};

function createSellerReadRepository() {
  return {
    ...transactionRepository,
    findAccountStatus: readActiveSession,
  };
}

export function createSellerApplicationServiceRepository(): SellerApplicationServiceRepository {
  return {
    ...transactionRepository,
    findAccountStatus: fenceActiveSession,
    async findOwnedApplication(applicationId, userId, session) {
      const app = await SellerApplication.findOne({ _id: applicationId, userId }).session(session);
      if (!app) return null;
      return { id: app._id.toString(), userId: app.userId.toString(), status: app.status, updatedAt: app.updatedAt };
    },
    async compareAndSet({ snapshot, command, updatedAt }, session) {
      const filter = {
        _id: snapshot.id, userId: snapshot.userId, status: command.expectedStatus,
        updatedAt: snapshot.updatedAt,
      };
      const app = await SellerApplication.findOne(filter).session(session);
      if (!app) return false;
      // Document validation is necessary: query validators alone do not check lifecycle invariants.
      app.set({ ...command.update.$set, updatedAt });
      await app.validate();
      const result = await SellerApplication.updateOne(filter, {
        $set: { ...command.update.$set, updatedAt },
      }, { session, timestamps: false, runValidators: true });
      return result.matchedCount === 1 && result.modifiedCount === 1;
    },
    async appendSubmissionAudit(input, session) {
      await AuditEvent.create([{
        actorType: "user", actorUserId: input.userId, action: "seller.application.submitted",
        targetType: "seller_application", targetId: input.applicationId,
        outcome: "success", requestId: input.requestId,
        changedFields: ["businessName", "sellerType", "status", "submittedAt", "reviewedBy",
          "reviewedAt", "decisionNote", "sellerProfileId", "updatedAt"],
      }], { session });
    },
  };
}


const applicantViewSchema = z.object({
  applicationId: objectId,
  applicationVersion: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  businessName: sellerApplicationInputSchema.shape.businessName,
  sellerType: sellerApplicationInputSchema.shape.sellerType,
  status: z.enum(["draft", "submitted", "underReview", "needsInformation", "approved", "rejected", "withdrawn"]),
  updatedAt: isoTimestamp,
  submittedAt: isoTimestamp.nullable(),
}).strict();

export type SellerApplicationView = z.infer<typeof applicantViewSchema>;
export type SellerApplicationViewResult =
  | { ok: true; application: SellerApplicationView | null }
  | { ok: false; code: Failure };
type OwnedView = { ownerId: string; application: SellerApplicationView };
type DraftInput = z.infer<typeof sellerApplicationInputSchema>;
type DraftRepository = Pick<SellerApplicationServiceRepository, "connect" | "runTransaction" | "findAccountStatus"> & {
  findLatestOwned(userId: string, session: ClientSession): Promise<OwnedView | null>;
  insertDraft(input: DraftInput & { userId: string; applicationVersion: number }, session: ClientSession): Promise<OwnedView>;
  appendDraftAudit(input: { applicationId: string; userId: string; requestId: string }, session: ClientSession): Promise<void>;
};
type DraftDependencies = { repository?: DraftRepository; resolveSession?: SessionIdentityResolver };
type DraftReadDependencies = {
  repository?: Pick<DraftRepository, "connect" | "runTransaction" | "findAccountStatus" | "findLatestOwned">;
  resolveSession?: SessionIdentityResolver;
};

function safeOwnedView(value: OwnedView, ownerId: string): SellerApplicationView {
  if (value.ownerId !== ownerId) throw new Error("Invalid application ownership");
  return applicantViewSchema.parse(value.application);
}

function isDuplicateKey(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

type ApplicantReadResult<T> = ({ ok: true } & T) | { ok: false; code: Failure };

async function readOwnedApplication<T extends object>(
  dependencies: DraftReadDependencies,
  project: (application: SellerApplicationView | null, session: ClientSession, ownerId: string) => T | Promise<T>,
): Promise<ApplicantReadResult<T>> {
  try {
    const actor = parseSessionIdentity(await (dependencies.resolveSession ?? resolveSessionIdentity)());
    if (!actor) return { ok: false, code: "unauthenticated" };
    const repository = dependencies.repository ?? { ...createSellerReadRepository(), findLatestOwned };
    await repository.connect();
    return await repository.runTransaction<ApplicantReadResult<T>>(async (session) => {
      if (await repository.findAccountStatus(actor.userId, session, actor.sessionId) !== "active") throw new SubmissionDenied("forbidden");
      const current = await repository.findLatestOwned(actor.userId, session);
      return { ...await project(current ? safeOwnedView(current, actor.userId) : null, session, actor.userId), ok: true };
    });
  } catch (error) {
    return { ok: false, code: error instanceof SubmissionDenied ? error.code : "unavailable" };
  }
}

/** Internal owner-only read; the caller cannot select a different account. */
export function readLatestSellerApplication(dependencies: DraftReadDependencies = {}): Promise<SellerApplicationViewResult> {
  return readOwnedApplication(dependencies, application => ({ application }));
}

/** First application or a fresh version following a withdrawn application only.
 * Rejected/approved applications require their separate governed lifecycle.
 */
export async function createSellerApplicationDraft(input: unknown, dependencies: DraftDependencies = {}): Promise<SellerApplicationViewResult> {
  const parsed = sellerApplicationInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  try {
    const actor = parseSessionIdentity(await (dependencies.resolveSession ?? resolveSessionIdentity)());
    if (!actor) return { ok: false, code: "unauthenticated" };
    const { userId } = actor;
    const repository = dependencies.repository ?? createSellerApplicationDraftRepository();
    const requestId = randomUUID();
    await repository.connect();
    return await repository.runTransaction<SellerApplicationViewResult>(async (session) => {
      if (await repository.findAccountStatus(userId, session, actor.sessionId) !== "active") throw new SubmissionDenied("forbidden");
      const record = await repository.findLatestOwned(userId, session);
      const current = record ? safeOwnedView(record, userId) : null;
      if (current && current.status !== "withdrawn") throw new SubmissionDenied("conflict");
      const applicationVersion = (current?.applicationVersion ?? 0) + 1;
      if (!Number.isSafeInteger(applicationVersion)) throw new Error("Invalid next application version");
      let inserted: OwnedView;
      try {
        inserted = await repository.insertDraft({ ...parsed.data, userId, applicationVersion }, session);
      } catch (error) {
        // A concurrent creator can win the unique version or active-application index.
        // Throw out of the transaction so no audit or partial draft is committed.
        if (isDuplicateKey(error)) throw new SubmissionDenied("conflict");
        throw error;
      }
      const application = safeOwnedView(inserted, userId);
      if (application.status !== "draft" || application.applicationVersion !== applicationVersion ||
          application.submittedAt !== null || application.businessName !== parsed.data.businessName ||
          application.sellerType !== parsed.data.sellerType) throw new Error("Invalid inserted draft");
      await repository.appendDraftAudit({ applicationId: application.applicationId, userId, requestId }, session);
      return { ok: true, application };
    });
  } catch (error) {
    return { ok: false, code: error instanceof SubmissionDenied ? error.code : "unavailable" };
  }
}

const applicantProjection = {
  _id: 1, userId: 1, applicationVersion: 1, businessName: 1, sellerType: 1,
  status: 1, updatedAt: 1, submittedAt: 1,
} as const;

function projectApplication(doc: {
  _id: { toString(): string };
  userId: { toString(): string };
  applicationVersion: unknown; businessName: unknown; sellerType: unknown; status: unknown;
  updatedAt: Date; submittedAt: Date | null;
}): OwnedView {
  return {
    ownerId: doc.userId.toString(),
    application: applicantViewSchema.parse({
      applicationId: doc._id.toString(), applicationVersion: doc.applicationVersion,
      businessName: doc.businessName, sellerType: doc.sellerType, status: doc.status,
      updatedAt: doc.updatedAt.toISOString(), submittedAt: doc.submittedAt?.toISOString() ?? null,
    }),
  };
}

async function findLatestOwned(userId: string, session: ClientSession): Promise<OwnedView | null> {
  const app = await SellerApplication.findOne({ userId }).sort({ applicationVersion: -1 })
    .select(applicantProjection).session(session);
  return app ? projectApplication(app) : null;
}

export function createSellerApplicationDraftRepository(): DraftRepository {
  return {
    ...transactionRepository,
    findAccountStatus: fenceActiveSession,
    findLatestOwned,
    async insertDraft(input, session) {
      const [app] = await SellerApplication.create([{
        userId: input.userId, businessName: input.businessName, sellerType: input.sellerType,
        applicationVersion: input.applicationVersion, status: "draft",
      }], { session });
      if (!app) throw new Error("Draft was not created");
      return projectApplication(app);
    },
    async appendDraftAudit(input, session) {
      await AuditEvent.create([{
        actorType: "user", actorUserId: input.userId, action: "seller.application.draft_created",
        targetType: "seller_application", targetId: input.applicationId, outcome: "success",
        requestId: input.requestId,
        changedFields: ["businessName", "sellerType", "applicationVersion", "status"],
      }], { session });
    },
  };
}


const withdrawalSchema = z.object({ applicationId: objectId, expectedUpdatedAt: isoTimestamp }).strict();
type ApplicantEdit = { kind: "edit"; data: DraftInput } | { kind: "withdraw" };
type ApplicantMutationRepository = Pick<SellerApplicationServiceRepository, "connect" | "runTransaction" | "findAccountStatus"> & {
  findOwnedView(applicationId: string, userId: string, session: ClientSession): Promise<OwnedView | null>;
  mutate(current: SellerApplicationView, userId: string, mutation: ApplicantEdit, updatedAt: Date, session: ClientSession): Promise<OwnedView | null>;
  appendMutationAudit(input: { applicationId: string; userId: string; requestId: string; kind: ApplicantEdit["kind"] }, session: ClientSession): Promise<void>;
};
type ApplicantMutationDependencies = { repository?: ApplicantMutationRepository; resolveSession?: SessionIdentityResolver; now?: () => Date };

async function mutateOwnedApplication(
  target: z.infer<typeof withdrawalSchema>, mutation: ApplicantEdit, dependencies: ApplicantMutationDependencies,
): Promise<SellerApplicationViewResult> {
  try {
    const actor = parseSessionIdentity(await (dependencies.resolveSession ?? resolveSessionIdentity)());
    if (!actor) return { ok: false, code: "unauthenticated" };
    const { userId } = actor;
    const repository = dependencies.repository ?? createSellerApplicationMutationRepository();
    const requestId = randomUUID();
    await repository.connect();
    return await repository.runTransaction<SellerApplicationViewResult>(async (session) => {
      const accountStatus = await repository.findAccountStatus(userId, session, actor.sessionId);
      if (accountStatus !== "active") throw new SubmissionDenied("forbidden");
      const owned = await repository.findOwnedView(target.applicationId, userId, session);
      if (!owned || owned.ownerId !== userId || owned.application.applicationId !== target.applicationId)
        throw new SubmissionDenied("not_found");
      const current = safeOwnedView(owned, userId);
      if (current.updatedAt !== target.expectedUpdatedAt) throw new SubmissionDenied("conflict");
      if (mutation.kind === "edit" ? current.status !== "draft" : !canTransitionSellerApplication({
        accountStatus, actorType: "applicant", actorUserId: userId, applicantUserId: userId,
        currentStatus: current.status, nextStatus: "withdrawn",
      })) throw new SubmissionDenied("conflict");
      const clock = (dependencies.now ?? (() => new Date()))();
      if (!(clock instanceof Date) || !Number.isFinite(clock.getTime())) throw new Error("Invalid server time");
      const updatedAt = new Date(Math.max(clock.getTime(), Date.parse(current.updatedAt) + 1));
      if (!Number.isFinite(updatedAt.getTime())) throw new Error("Invalid concurrency token");
      const changed = await repository.mutate(current, userId, mutation, updatedAt, session);
      if (!changed) throw new SubmissionDenied("conflict");
      const application = safeOwnedView(changed, userId);
      const expected: SellerApplicationView = { ...current,
        ...(mutation.kind === "edit" ? mutation.data : { status: "withdrawn" as const }), updatedAt: updatedAt.toISOString() };
      if ((Object.keys(expected) as (keyof SellerApplicationView)[]).some(key => application[key] !== expected[key]))
        throw new Error("Unexpected mutation result");
      await repository.appendMutationAudit({ applicationId: current.applicationId, userId, requestId, kind: mutation.kind }, session);
      return { ok: true, application };
    });
  } catch (error) {
    return { ok: false, code: error instanceof SubmissionDenied ? error.code : "unavailable" };
  }
}

/** Save an existing owned draft without submitting it. */
export async function editSellerApplicationDraft(input: unknown, dependencies: ApplicantMutationDependencies = {}): Promise<SellerApplicationViewResult> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  const { applicationId, expectedUpdatedAt, businessName, sellerType } = parsed.data;
  return mutateOwnedApplication({ applicationId, expectedUpdatedAt }, { kind: "edit", data: { businessName, sellerType } }, dependencies);
}

/** Existing policy allows withdrawal only before reviewer start. */
export async function withdrawSellerApplication(input: unknown, dependencies: ApplicantMutationDependencies = {}): Promise<SellerApplicationViewResult> {
  const parsed = withdrawalSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  return mutateOwnedApplication(parsed.data, { kind: "withdraw" }, dependencies);
}

export function createSellerApplicationMutationRepository(): ApplicantMutationRepository {
  const base = createSellerApplicationServiceRepository();
  return {
    connect: base.connect, runTransaction: base.runTransaction, findAccountStatus: base.findAccountStatus,
    async findOwnedView(applicationId, userId, session) {
      const app = await SellerApplication.findOne({ _id: applicationId, userId }).select(applicantProjection).session(session);
      return app ? projectApplication(app) : null;
    },
    async mutate(current, userId, mutation, updatedAt, session) {
      const filter = { _id: current.applicationId, userId, status: current.status, updatedAt: new Date(current.updatedAt) };
      const app = await SellerApplication.findOne(filter).session(session);
      if (!app) return null;
      const changes = mutation.kind === "edit" ? { ...mutation.data, updatedAt } : { status: "withdrawn", updatedAt };
      app.set(changes);
      await app.validate();
      const result = await SellerApplication.updateOne(filter, { $set: changes }, { session, timestamps: false, runValidators: true });
      if (result.matchedCount !== 1 || result.modifiedCount !== 1) return null;
      return projectApplication(app);
    },
    async appendMutationAudit(input, session) {
      await AuditEvent.create([{
        actorType: "user", actorUserId: input.userId,
        action: input.kind === "edit" ? "seller.application.draft_edited" : "seller.application.withdrawn",
        targetType: "seller_application", targetId: input.applicationId, outcome: "success", requestId: input.requestId,
        changedFields: input.kind === "edit" ? ["businessName", "sellerType", "updatedAt"] : ["status", "updatedAt"],
      }], { session });
    },
  };
}


type ReviewStartRepository = Pick<SellerApplicationServiceRepository, "connect" | "runTransaction" | "findAccountStatus"> & {
  listActiveGrants(userId: string, session: ClientSession): Promise<TrustedAccessGrant[]>;
  findApplication(applicationId: string, session: ClientSession): Promise<Snapshot | null>;
  startReview(snapshot: Snapshot, updatedAt: Date, session: ClientSession): Promise<boolean>;
  appendReviewStartAudit(input: { applicationId: string; userId: string; requestId: string }, session: ClientSession): Promise<void>;
};
type ReviewStartDependencies = { repository?: ReviewStartRepository; resolveSession?: SessionIdentityResolver; now?: () => Date };
export type SellerReviewStartResult =
  | { ok: true; applicationId: string; status: "underReview"; updatedAt: string }
  | { ok: false; code: Failure };

/** Internal operation only. Review start is not approval or seller access. */
export async function startSellerApplicationReview(
  input: unknown, dependencies: ReviewStartDependencies = {},
): Promise<SellerReviewStartResult> {
  const parsed = withdrawalSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  try {
    const actor = parseSessionIdentity(await (dependencies.resolveSession ?? resolveSessionIdentity)());
    if (!actor) return { ok: false, code: "unauthenticated" };
    const { userId } = actor;
    const repository = dependencies.repository ?? createSellerReviewStartRepository();
    const requestId = randomUUID();
    await repository.connect();
    return await repository.runTransaction<SellerReviewStartResult>(async (session) => {
      const accountStatus = await repository.findAccountStatus(userId, session, actor.sessionId);
      if (accountStatus !== "active") throw new SubmissionDenied("forbidden");
      const grants = await repository.listActiveGrants(userId, session);
      if (!canAccessPlatformRole({ accountStatus, userId, requiredRole: "admin", grants }))
        throw new SubmissionDenied("forbidden");
      const current = await repository.findApplication(parsed.data.applicationId, session);
      if (!current || current.id !== parsed.data.applicationId) throw new SubmissionDenied("not_found");
      if (current.userId.toLowerCase() === userId) throw new SubmissionDenied("forbidden");
      if (!(current.updatedAt instanceof Date) || !Number.isFinite(current.updatedAt.getTime()) ||
          !objectId.safeParse(current.userId).success) throw new Error("Invalid application snapshot");
      if (current.updatedAt.toISOString() !== parsed.data.expectedUpdatedAt ||
          !canTransitionSellerApplication({
            accountStatus, actorType: "admin", actorUserId: userId, applicantUserId: current.userId,
            currentStatus: current.status, nextStatus: "underReview", grants,
          })) throw new SubmissionDenied("conflict");
      const clock = (dependencies.now ?? (() => new Date()))();
      if (!(clock instanceof Date) || !Number.isFinite(clock.getTime())) throw new Error("Invalid server time");
      const updatedAt = new Date(Math.max(clock.getTime(), current.updatedAt.getTime() + 1));
      if (!Number.isFinite(updatedAt.getTime())) throw new Error("Invalid concurrency token");
      if (!await repository.startReview(current, updatedAt, session)) throw new SubmissionDenied("conflict");
      await repository.appendReviewStartAudit({ applicationId: current.id, userId, requestId }, session);
      return { ok: true, applicationId: current.id, status: "underReview", updatedAt: updatedAt.toISOString() };
    });
  } catch (error) {
    return { ok: false, code: error instanceof SubmissionDenied ? error.code : "unavailable" };
  }
}

async function listReadOnlyAdminGrants(userId: string, session: ClientSession): Promise<TrustedAccessGrant[]> {
  const grants = await AccessGrant.find({
    userId, role: "admin", status: "active", scopeId: null,
    $expr: { $and: [
      { $eq: ["$role", "admin"] },
      { $eq: ["$status", "active"] },
      { $eq: [{ $type: "$scopeId" }, "null"] },
    ] },
  }).select({ userId: 1, role: 1, status: 1, scopeId: 1 }).session(session).lean();
  return grants.map(grant => ({
    userId: grant.userId.toString(), role: grant.role, status: grant.status,
    scopeId: grant.scopeId === null ? null : grant.scopeId?.toString() ?? "invalid",
  }));
}

export function createSellerReviewStartRepository(): ReviewStartRepository {
  return {
    ...transactionRepository,
    findAccountStatus: fenceActiveSession,
    listActiveGrants: (userId, session) => fenceActiveGrant(userId, { role: "admin", scopeId: null }, session),
    async findApplication(applicationId, session) {
      const app = await SellerApplication.findById(applicationId).session(session);
      return app ? { id: app._id.toString(), userId: app.userId.toString(), status: app.status, updatedAt: app.updatedAt } : null;
    },
    async startReview(snapshot, updatedAt, session) {
      const filter = { _id: snapshot.id, userId: snapshot.userId, status: "submitted", updatedAt: snapshot.updatedAt };
      const app = await SellerApplication.findOne(filter).session(session);
      if (!app) return false;
      const changes = { status: "underReview", updatedAt };
      app.set(changes);
      await app.validate();
      const result = await SellerApplication.updateOne(filter, { $set: changes }, { session, timestamps: false, runValidators: true });
      return result.matchedCount === 1 && result.modifiedCount === 1;
    },
    async appendReviewStartAudit(input, session) {
      await AuditEvent.create([{
        actorType: "user", actorUserId: input.userId, action: "seller.application.review_started",
        targetType: "seller_application", targetId: input.applicationId, outcome: "success",
        requestId: input.requestId, changedFields: ["status", "updatedAt"],
      }], { session });
    },
  };
}


const reviewDecisionSchema = withdrawalSchema.extend({
  decision: z.enum(["needsInformation", "rejected"]),
  decisionNote: z.string().trim().min(8).max(500).refine(value => Array.from(value).every(char => char.charCodeAt(0) >= 32 && char.charCodeAt(0) !== 127)),
}).strict();
type ReviewDecision = z.infer<typeof reviewDecisionSchema>["decision"];
type ReviewDecisionRepository = Pick<ReviewStartRepository, "connect" | "runTransaction" | "findAccountStatus" | "listActiveGrants" | "findApplication"> & {
  decide(snapshot: Snapshot, input: { decision: ReviewDecision; decisionNote: string; reviewerId: string; updatedAt: Date }, session: ClientSession): Promise<boolean>;
  appendDecisionAudit(input: { applicationId: string; userId: string; decision: ReviewDecision; decisionNote: string; requestId: string }, session: ClientSession): Promise<void>;
};
type ReviewDecisionDependencies = { repository?: ReviewDecisionRepository; resolveSession?: SessionIdentityResolver; now?: () => Date };
export type SellerReviewDecisionResult =
  | { ok: true; applicationId: string; status: ReviewDecision; updatedAt: string }
  | { ok: false; code: Failure };

/** Internal non-approval decision. The note is restricted internal rationale, never applicant feedback. */
export async function decideSellerApplicationReview(
  input: unknown, dependencies: ReviewDecisionDependencies = {},
): Promise<SellerReviewDecisionResult> {
  const parsed = reviewDecisionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  try {
    const actor = parseSessionIdentity(await (dependencies.resolveSession ?? resolveSessionIdentity)());
    if (!actor) return { ok: false, code: "unauthenticated" };
    const { userId } = actor;
    const repository = dependencies.repository ?? createSellerReviewDecisionRepository();
    const requestId = randomUUID();
    await repository.connect();
    return await repository.runTransaction<SellerReviewDecisionResult>(async session => {
      const accountStatus = await repository.findAccountStatus(userId, session, actor.sessionId);
      if (accountStatus !== "active") throw new SubmissionDenied("forbidden");
      const grants = await repository.listActiveGrants(userId, session);
      if (!canAccessPlatformRole({ accountStatus, userId, requiredRole: "admin", grants }))
        throw new SubmissionDenied("forbidden");
      const current = await repository.findApplication(parsed.data.applicationId, session);
      if (!current || current.id !== parsed.data.applicationId) throw new SubmissionDenied("not_found");
      const applicant = objectId.safeParse(current.userId);
      if (!applicant.success || !(current.updatedAt instanceof Date) || !Number.isFinite(current.updatedAt.getTime()))
        throw new Error("Invalid application snapshot");
      if (applicant.data === userId) throw new SubmissionDenied("forbidden");
      const { decision, decisionNote } = parsed.data;
      if (current.updatedAt.toISOString() !== parsed.data.expectedUpdatedAt ||
          !canTransitionSellerApplication({
            accountStatus, actorType: "admin", actorUserId: userId, applicantUserId: current.userId,
            currentStatus: current.status, nextStatus: decision, decisionNote, grants,
          })) throw new SubmissionDenied("conflict");
      const clock = (dependencies.now ?? (() => new Date()))();
      if (!(clock instanceof Date) || !Number.isFinite(clock.getTime())) throw new Error("Invalid server time");
      const updatedAt = new Date(Math.max(clock.getTime(), current.updatedAt.getTime() + 1));
      if (!Number.isFinite(updatedAt.getTime())) throw new Error("Invalid concurrency token");
      if (!await repository.decide(current, { decision, decisionNote, reviewerId: userId, updatedAt }, session))
        throw new SubmissionDenied("conflict");
      await repository.appendDecisionAudit({ applicationId: current.id, userId, decision, decisionNote, requestId }, session);
      return { ok: true, applicationId: current.id, status: decision, updatedAt: updatedAt.toISOString() };
    });
  } catch (error) {
    return { ok: false, code: error instanceof SubmissionDenied ? error.code : "unavailable" };
  }
}

export function createSellerReviewDecisionRepository(): ReviewDecisionRepository {
  const base = createSellerReviewStartRepository();
  return {
    connect: base.connect, runTransaction: base.runTransaction, findAccountStatus: base.findAccountStatus,
    listActiveGrants: base.listActiveGrants, findApplication: base.findApplication,
    async decide(snapshot, input, session) {
      const filter = { _id: snapshot.id, userId: snapshot.userId, status: "underReview", updatedAt: snapshot.updatedAt };
      const app = await SellerApplication.findOne(filter).session(session);
      if (!app) return false;
      const changes = { status: input.decision, reviewedBy: input.reviewerId, reviewedAt: input.updatedAt,
        decisionNote: input.decisionNote, updatedAt: input.updatedAt };
      app.set(changes);
      await app.validate();
      const result = await SellerApplication.updateOne(filter, { $set: changes }, { session, timestamps: false, runValidators: true });
      return result.matchedCount === 1 && result.modifiedCount === 1;
    },
    async appendDecisionAudit(input, session) {
      await AuditEvent.create([{
        actorType: "user", actorUserId: input.userId,
        action: input.decision === "needsInformation" ? "seller.application.information_requested" : "seller.application.rejected",
        targetType: "seller_application", targetId: input.applicationId, outcome: "success",
        reason: input.decisionNote, requestId: input.requestId,
        changedFields: ["status", "reviewedBy", "reviewedAt", "decisionNote", "updatedAt"],
      }], { session });
    },
  };
}

const adminQueueStatuses = ["submitted", "underReview", "needsInformation", "rejected", "approved", "withdrawn"] as const;
const adminStatus = z.enum(adminQueueStatuses);
const adminQueueInput = z.strictObject({
  status: adminStatus.optional(),
  search: z.string().max(64).trim().min(2).regex(/^[^\p{Cc}]+$/u).optional(),
  page: z.number().int().min(1).max(100).default(1),
});
const queueSize = 20;
const historySize = 20;
const adminApplicationSchema = applicantViewSchema.extend({ status: adminStatus, submittedAt: isoTimestamp });
type AdminApplication = z.infer<typeof adminApplicationSchema>;
type AdminReadResult<T> = ({ ok: true } & T) | { ok: false; code: Failure };

async function readAsApplicationAdmin<T extends object>(
  work: (session: ClientSession) => Promise<T>,
  resolveActor: SessionIdentityResolver,
): Promise<AdminReadResult<T>> {
  try {
    const actor = parseSessionIdentity(await resolveActor());
    if (!actor) return { ok: false, code: "unauthenticated" };
    const repository = createSellerReadRepository();
    await repository.connect();
    return await repository.runTransaction<AdminReadResult<T>>(async session => {
      const { userId } = actor;
      const accountStatus = await repository.findAccountStatus(userId, session, actor.sessionId);
      if (accountStatus !== "active") throw new SubmissionDenied("forbidden");
      const grants = await listReadOnlyAdminGrants(userId, session);
      if (!canAccessPlatformRole({ accountStatus, userId, requiredRole: "admin", grants })) {
        throw new SubmissionDenied("forbidden");
      }
      return { ...await work(session), ok: true };
    });
  } catch (error) {
    return { ok: false, code: error instanceof SubmissionDenied ? error.code : "unavailable" };
  }
}

function projectAdminApplication(doc: Parameters<typeof projectApplication>[0]): AdminApplication {
  const { ownerId, application } = projectApplication(doc);
  objectId.parse(ownerId);
  return adminApplicationSchema.parse(application);
}

/** Read-only internal queue. Drafts are private to the applicant. */
export async function listAdminSellerApplications(
  input: unknown, dependencies: { resolveSession?: SessionIdentityResolver } = {},
): Promise<AdminReadResult<{ applications: AdminApplication[]; page: number; hasNext: boolean; atPageLimit: boolean }>> {
  const query = adminQueueInput.safeParse(input);
  if (!query.success) return { ok: false, code: "invalid" };
  const { status, search, page } = query.data;
  const id = objectId.safeParse(search);
  const prefix = search?.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return readAsApplicationAdmin(async session => {
    const docs = await SellerApplication.find({
      status: status ?? { $in: adminQueueStatuses },
      ...(id.success ? { _id: id.data } : prefix ? { businessName: new RegExp(`^${prefix}`, "i") } : {}),
    }).select(applicantProjection).sort({ submittedAt: -1, _id: -1 })
      .skip((page - 1) * queueSize).limit(queueSize + 1).maxTimeMS(2500).lean().session(session);
    return {
      applications: docs.slice(0, queueSize).map(projectAdminApplication),
      page,
      hasNext: page < 100 && docs.length > queueSize,
      atPageLimit: page === 100 && docs.length > queueSize,
    };
  }, dependencies.resolveSession ?? resolveSessionIdentity);
}

/** A bounded summary of prior submitted versions, excluding actor and audit metadata. */
export async function readAdminSellerApplication(
  input: unknown, dependencies: { resolveSession?: SessionIdentityResolver } = {},
): Promise<AdminReadResult<{ application: AdminApplication; priorVersions: AdminApplication[]; hasMoreHistory: boolean }>> {
  const id = objectId.safeParse(input);
  if (!id.success) return { ok: false, code: "invalid" };
  return readAsApplicationAdmin(async session => {
    const doc = await SellerApplication.findOne({ _id: id.data, status: { $in: adminQueueStatuses } })
      .select(applicantProjection).lean().session(session);
    if (!doc) throw new SubmissionDenied("not_found");
    const application = projectAdminApplication(doc);
    const history = await SellerApplication.find({
      userId: doc.userId, applicationVersion: { $lt: application.applicationVersion }, status: { $in: adminQueueStatuses },
    }).select(applicantProjection).sort({ applicationVersion: -1 })
      .limit(historySize + 1).maxTimeMS(2500).lean().session(session);
    return {
      application,
      priorVersions: history.slice(0, historySize).map(projectAdminApplication),
      hasMoreHistory: history.length > historySize,
    };
  }, dependencies.resolveSession ?? resolveSessionIdentity);
}

type ApplicantFeedback = "more_information_requested" | "application_rejected";

const applicantProgress = {
  draft: "resume_draft",
  submitted: "await_review",
  underReview: "await_review",
  needsInformation: "update_and_resubmit",
  rejected: "decision_available",
  withdrawn: "start_new_draft",
  approved: "decision_available",
} as const satisfies Record<SellerApplicationView["status"], string>;

function feedbackForStatus(status: SellerApplicationView["status"] | undefined): ApplicantFeedback | null {
  switch (status) {
    case "needsInformation": return "more_information_requested";
    case "rejected": return "application_rejected";
    default: return null;
  }
}

const applicantHistoryActions = {
  "seller.application.draft_created": "draft_created",
  "seller.application.draft_edited": "draft_edited",
  "seller.application.submitted": "submitted",
  "seller.application.withdrawn": "withdrawn",
  "seller.application.review_started": "review_started",
  "seller.application.information_requested": "information_requested",
  "seller.application.rejected": "rejected",
} as const;

const applicantHistoryAction = z.enum(Object.keys(applicantHistoryActions) as (keyof typeof applicantHistoryActions)[]);
const applicantHistoryLimit = 20;

async function projectOnboardingProgress(application: SellerApplicationView | null, session: ClientSession) {
    const events = application ? await AuditEvent.find({
      targetType: "seller_application", targetId: application.applicationId, outcome: "success",
      action: { $in: applicantHistoryAction.options },
    }).select({ _id: 0, action: 1, createdAt: 1 })
      .sort({ createdAt: -1, _id: -1 }).limit(applicantHistoryLimit + 1).maxTimeMS(2500).session(session).lean() : [];
    return {
      application,
      nextStep: application ? applicantProgress[application.status] : "start_new_draft" as const,
      feedback: feedbackForStatus(application?.status),
      history: events.slice(0, applicantHistoryLimit).map(event => ({
        kind: applicantHistoryActions[applicantHistoryAction.parse(event.action)],
        occurredAt: isoTimestamp.parse(event.createdAt.toISOString()),
      })),
      hasMoreHistory: events.length > applicantHistoryLimit,
    };
}

/** Read resumable state and a bounded safe timeline in the owner's session snapshot. */
export function readSellerOnboardingProgress(dependencies: DraftReadDependencies = {}) {
  return readOwnedApplication(dependencies, projectOnboardingProgress);
}

/** Server-only composition: the extension shares the authorized owner read transaction. */
export function readSellerOnboardingProgressWith<T>(
  project: (application: SellerApplicationView | null, session: ClientSession, ownerId: string) => Promise<T>,
  dependencies: DraftReadDependencies = {},
) {
  return readOwnedApplication(dependencies, async (application, session, ownerId) => ({
    ...await projectOnboardingProgress(application, session),
    extension: await project(application, session, ownerId),
  }));
}

/** Applicant-visible status codes derived from the latest owned application. */
export async function readLatestSellerApplicationFeedback(
  dependencies: DraftReadDependencies = {},
): Promise<{ ok: true; feedback: ApplicantFeedback | null } | { ok: false; code: Failure }> {
  const result = await readLatestSellerApplication(dependencies);
  return result.ok ? { ok: true, feedback: feedbackForStatus(result.application?.status) } : result;
}
