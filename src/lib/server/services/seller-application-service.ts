import "server-only";

import mongoose, { type ClientSession } from "mongoose";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  SellerApplication,
  SELLER_APPLICATION_FEEDBACK_CODES,
} from "../models/seller-application";
import { UserAccount } from "../models/user-account";
import { AuditEvent } from "../models/audit-event";
import { AccessGrant } from "../models/access-grant";
import { canAccessPlatformRole, type TrustedAccessGrant } from "../auth/authorization-policy";
import { buildSellerApplicationSubmissionCommand, type SellerApplicationSubmissionCommand } from "../auth/seller-application-submission-command";
import { canTransitionSellerApplication } from "../auth/seller-application-policy";
import {
  sellerApplicationInputSchema,
  nextSellerApplicationIdentityRevision,
} from "../auth/seller-application-input";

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
  findAccountStatus(userId: string, session: ClientSession): Promise<string | null>;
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
    resolveUserId?: () => Promise<unknown>;
    now?: () => Date;
  } = {},
): Promise<SellerApplicationSubmissionResult> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  try {
    const actor = objectId.safeParse(await (dependencies.resolveUserId ?? resolveUserId)());
    if (!actor.success) return { ok: false, code: "unauthenticated" };
    const userId = actor.data;
    const repository = dependencies.repository ?? createSellerApplicationServiceRepository();
    const requestId = randomUUID();
    await repository.connect();
    return await repository.runTransaction<SellerApplicationSubmissionResult>(async (session) => {
      const accountStatus = await repository.findAccountStatus(userId, session);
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

async function resolveUserId(): Promise<unknown> {
  const { auth } = await import("../../../auth");
  const session = await auth();
  return (session?.user as { id?: unknown } | undefined)?.id;
}

export function createSellerApplicationServiceRepository(): SellerApplicationServiceRepository {
  return {
    async connect() {
      const { connectToDatabase } = await import("../db");
      await connectToDatabase();
    },
    async runTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T> {
      const session = await mongoose.startSession();
      try {
        let result: T | undefined;
        await session.withTransaction(async () => { result = await work(session); });
        if (result === undefined) throw new Error("Transaction returned no result");
        return result;
      } finally { await session.endSession(); }
    },
    async findAccountStatus(userId, session) {
      const account = await UserAccount.findById(userId).select({ status: 1 }).session(session);
      return account?.status ?? null;
    },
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
      const identityRevision =
        nextSellerApplicationIdentityRevision(
          {
            businessName: app.businessName,
            sellerType: app.sellerType,
            identityRevision: app.identityRevision,
          },
          command.update.$set,
        );
      // Document validation is necessary: query validators alone do not check lifecycle invariants.
      app.set({
        ...command.update.$set,
        identityRevision,
        applicantFeedbackCodes: [],
        updatedAt,
      });
      await app.validate();
      const result = await SellerApplication.updateOne(filter, {
        $set: {
          ...command.update.$set,
          identityRevision,
          applicantFeedbackCodes: [],
          updatedAt,
        },
      }, { session, timestamps: false, runValidators: true });
      return result.matchedCount === 1 && result.modifiedCount === 1;
    },
    async appendSubmissionAudit(input, session) {
      await AuditEvent.create([{
        actorType: "user", actorUserId: input.userId, action: "seller.application.submitted",
        targetType: "seller_application", targetId: input.applicationId,
        outcome: "success", requestId: input.requestId,
        changedFields: ["businessName", "sellerType", "identityRevision", "status", "submittedAt", "reviewedBy",
          "reviewedAt", "decisionNote", "sellerProfileId", "applicantFeedbackCodes", "updatedAt"],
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
type DraftDependencies = { repository?: DraftRepository; resolveUserId?: () => Promise<unknown> };

function safeOwnedView(value: OwnedView, ownerId: string): SellerApplicationView {
  if (value.ownerId !== ownerId) throw new Error("Invalid application ownership");
  return applicantViewSchema.parse(value.application);
}

function isDuplicateKey(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

/** Internal read for a resumable onboarding journey. No client-supplied account identity. */
export async function readLatestSellerApplication(dependencies: DraftDependencies = {}): Promise<SellerApplicationViewResult> {
  try {
    const actor = objectId.safeParse(await (dependencies.resolveUserId ?? resolveUserId)());
    if (!actor.success) return { ok: false, code: "unauthenticated" };
    const repository = dependencies.repository ?? createSellerApplicationDraftRepository();
    await repository.connect();
    return await repository.runTransaction<SellerApplicationViewResult>(async (session) => {
      if (await repository.findAccountStatus(actor.data, session) !== "active") throw new SubmissionDenied("forbidden");
      const current = await repository.findLatestOwned(actor.data, session);
      return { ok: true, application: current ? safeOwnedView(current, actor.data) : null };
    });
  } catch (error) {
    return { ok: false, code: error instanceof SubmissionDenied ? error.code : "unavailable" };
  }
}

/** First application or a fresh version following a withdrawn application only.
 * Rejected/approved applications require their separate governed lifecycle.
 */
export async function createSellerApplicationDraft(input: unknown, dependencies: DraftDependencies = {}): Promise<SellerApplicationViewResult> {
  const parsed = sellerApplicationInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  try {
    const actor = objectId.safeParse(await (dependencies.resolveUserId ?? resolveUserId)());
    if (!actor.success) return { ok: false, code: "unauthenticated" };
    const userId = actor.data;
    const repository = dependencies.repository ?? createSellerApplicationDraftRepository();
    const requestId = randomUUID();
    await repository.connect();
    return await repository.runTransaction<SellerApplicationViewResult>(async (session) => {
      if (await repository.findAccountStatus(userId, session) !== "active") throw new SubmissionDenied("forbidden");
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

export function createSellerApplicationDraftRepository(): DraftRepository {
  const base = createSellerApplicationServiceRepository();
  return {
    connect: base.connect,
    runTransaction: base.runTransaction,
    findAccountStatus: base.findAccountStatus,
    async findLatestOwned(userId, session) {
      const app = await SellerApplication.findOne({ userId }).sort({ applicationVersion: -1 })
        .select(applicantProjection).session(session);
      return app ? projectApplication(app) : null;
    },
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
type ApplicantMutationDependencies = { repository?: ApplicantMutationRepository; resolveUserId?: () => Promise<unknown>; now?: () => Date };

async function mutateOwnedApplication(
  target: z.infer<typeof withdrawalSchema>, mutation: ApplicantEdit, dependencies: ApplicantMutationDependencies,
): Promise<SellerApplicationViewResult> {
  try {
    const actor = objectId.safeParse(await (dependencies.resolveUserId ?? resolveUserId)());
    if (!actor.success) return { ok: false, code: "unauthenticated" };
    const userId = actor.data;
    const repository = dependencies.repository ?? createSellerApplicationMutationRepository();
    const requestId = randomUUID();
    await repository.connect();
    return await repository.runTransaction<SellerApplicationViewResult>(async (session) => {
      const accountStatus = await repository.findAccountStatus(userId, session);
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
      const changes = mutation.kind === "edit"
        ? {
            ...mutation.data,
            updatedAt,
            identityRevision: nextSellerApplicationIdentityRevision(
              {
                businessName: app.businessName,
                sellerType: app.sellerType,
                identityRevision: app.identityRevision,
              },
              mutation.data,
            ),
          }
        : { status: "withdrawn", updatedAt };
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
        changedFields: input.kind === "edit" ? ["businessName", "sellerType", "identityRevision", "updatedAt"] : ["status", "updatedAt"],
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
type ReviewStartDependencies = { repository?: ReviewStartRepository; resolveUserId?: () => Promise<unknown>; now?: () => Date };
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
    const actor = objectId.safeParse(await (dependencies.resolveUserId ?? resolveUserId)());
    if (!actor.success) return { ok: false, code: "unauthenticated" };
    const userId = actor.data;
    const repository = dependencies.repository ?? createSellerReviewStartRepository();
    const requestId = randomUUID();
    await repository.connect();
    return await repository.runTransaction<SellerReviewStartResult>(async (session) => {
      const accountStatus = await repository.findAccountStatus(userId, session);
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

export function createSellerReviewStartRepository(): ReviewStartRepository {
  const base = createSellerApplicationServiceRepository();
  return {
    connect: base.connect, runTransaction: base.runTransaction, findAccountStatus: base.findAccountStatus,
    async listActiveGrants(userId, session) {
      const grants = await AccessGrant.find({ userId, role: "admin", status: "active", scopeId: null,
        $expr: { $and: [
          { $eq: [{ $type: "$scopeId" }, "null"] },
          { $eq: [{ $type: "$userId" }, "objectId"] },
          { $eq: ["$role", "admin"] },
          { $eq: ["$status", "active"] },
        ] },
      })
        .select({ userId: 1, role: 1, status: 1, scopeId: 1 }).session(session);
      return grants.map(grant => ({
        userId: grant.userId.toString(), role: grant.role, status: grant.status,
        scopeId: grant.scopeId === null ? null : grant.scopeId?.toString() ?? "invalid",
      }));
    },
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


const feedbackCodeList = z.array(
  z.enum(SELLER_APPLICATION_FEEDBACK_CODES),
).max(SELLER_APPLICATION_FEEDBACK_CODES.length)
  .refine(codes => new Set(codes).size === codes.length);

type FeedbackCode = z.infer<typeof feedbackCodeList>[number];

const reviewDecisionSchema = withdrawalSchema.extend({
  feedbackCodes: feedbackCodeList.default([]),
  decision: z.enum(["needsInformation", "rejected"]),
  decisionNote: z.string().trim().min(8).max(500).refine(value => Array.from(value).every(char => char.charCodeAt(0) >= 32 && char.charCodeAt(0) !== 127)),
}).strict().refine(input =>
  input.decision === "needsInformation"
    ? input.feedbackCodes.length > 0
    : input.feedbackCodes.length === 0,
);
type ReviewDecision = z.infer<typeof reviewDecisionSchema>["decision"];
type ReviewDecisionRepository = Pick<ReviewStartRepository, "connect" | "runTransaction" | "findAccountStatus" | "listActiveGrants" | "findApplication"> & {
  decide(snapshot: Snapshot, input: { decision: ReviewDecision; decisionNote: string; feedbackCodes: FeedbackCode[]; reviewerId: string; updatedAt: Date }, session: ClientSession): Promise<boolean>;
  appendDecisionAudit(input: { applicationId: string; userId: string; decision: ReviewDecision; decisionNote: string; feedbackCodes: FeedbackCode[]; requestId: string }, session: ClientSession): Promise<void>;
};
type ReviewDecisionDependencies = { repository?: ReviewDecisionRepository; resolveUserId?: () => Promise<unknown>; now?: () => Date };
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
    const actor = objectId.safeParse(await (dependencies.resolveUserId ?? resolveUserId)());
    if (!actor.success) return { ok: false, code: "unauthenticated" };
    const userId = actor.data;
    const repository = dependencies.repository ?? createSellerReviewDecisionRepository();
    const requestId = randomUUID();
    await repository.connect();
    return await repository.runTransaction<SellerReviewDecisionResult>(async session => {
      const accountStatus = await repository.findAccountStatus(userId, session);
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
      const { decision, decisionNote, feedbackCodes } = parsed.data;
      if (current.updatedAt.toISOString() !== parsed.data.expectedUpdatedAt ||
          !canTransitionSellerApplication({
            accountStatus, actorType: "admin", actorUserId: userId, applicantUserId: current.userId,
            currentStatus: current.status, nextStatus: decision, decisionNote, grants,
          })) throw new SubmissionDenied("conflict");
      const clock = (dependencies.now ?? (() => new Date()))();
      if (!(clock instanceof Date) || !Number.isFinite(clock.getTime())) throw new Error("Invalid server time");
      const updatedAt = new Date(Math.max(clock.getTime(), current.updatedAt.getTime() + 1));
      if (!Number.isFinite(updatedAt.getTime())) throw new Error("Invalid concurrency token");
      if (!await repository.decide(current, { decision, decisionNote, feedbackCodes, reviewerId: userId, updatedAt }, session))
        throw new SubmissionDenied("conflict");
      await repository.appendDecisionAudit({ applicationId: current.id, userId, decision, decisionNote, feedbackCodes, requestId }, session);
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
        decisionNote: input.decisionNote,
        applicantFeedbackCodes: input.feedbackCodes,
        updatedAt: input.updatedAt };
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
        ...(input.decision === "needsInformation"
          ? { sellerFeedbackCodes: input.feedbackCodes }
          : {}),
        changedFields: [
          "status", "reviewedBy", "reviewedAt", "decisionNote",
          "applicantFeedbackCodes", "updatedAt",
        ],
      }], { session });
    },
  };
}


const adminReadStatus = z.enum([
  "submitted",
  "underReview",
  "needsInformation",
  "approved",
  "rejected",
  "withdrawn",
]);

const adminQueueSchema = z.object({
  status: adminReadStatus.optional(),
  before: objectId.optional(),
  limit: z.number().int().min(1).max(50).default(20),
}).strict();

const adminDetailSchema = z.object({
  applicationId: objectId,
}).strict();

type AdminQueueInput = z.infer<typeof adminQueueSchema>;

type AdminReadRepository = Pick<
  ReviewStartRepository,
  "connect" | "runTransaction" |
  "findAccountStatus" | "listActiveGrants"
> & {
  listApplications(
    input: AdminQueueInput,
    session: ClientSession,
  ): Promise<unknown[]>;
  findReadableApplication(
    applicationId: string,
    session: ClientSession,
  ): Promise<unknown | null>;
};

type AdminReadDependencies = {
  repository?: AdminReadRepository;
  resolveUserId?: () => Promise<unknown>;
};

type AdminReadFailure = {
  ok: false;
  code: Failure;
};

export type SellerAdminQueueResult =
  | {
      ok: true;
      applications: SellerApplicationView[];
      nextCursor: string | null;
    }
  | AdminReadFailure;

export type SellerAdminDetailResult =
  | { ok: true; application: SellerApplicationView }
  | AdminReadFailure;

async function withSellerAdminRead<T>(
  dependencies: AdminReadDependencies,
  work: (
    repository: AdminReadRepository,
    session: ClientSession,
  ) => Promise<T>,
): Promise<T | AdminReadFailure> {
  try {
    const actor = objectId.safeParse(
      await (dependencies.resolveUserId ?? resolveUserId)(),
    );

    if (!actor.success) {
      return { ok: false, code: "unauthenticated" };
    }

    const repository =
      dependencies.repository ?? createSellerAdminReadRepository();

    await repository.connect();

    return await repository.runTransaction(async session => {
      const accountStatus =
        await repository.findAccountStatus(actor.data, session);

      if (accountStatus !== "active") {
        throw new SubmissionDenied("forbidden");
      }

      const grants =
        await repository.listActiveGrants(actor.data, session);

      if (!canAccessPlatformRole({
        accountStatus,
        userId: actor.data,
        requiredRole: "admin",
        grants,
      })) {
        throw new SubmissionDenied("forbidden");
      }

      return work(repository, session);
    });
  } catch (error) {
    return {
      ok: false,
      code: error instanceof SubmissionDenied
        ? error.code
        : "unavailable",
    };
  }
}

export async function listSellerApplicationsForAdmin(
  input: unknown,
  dependencies: AdminReadDependencies = {},
): Promise<SellerAdminQueueResult> {
  const parsed = adminQueueSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  return withSellerAdminRead<
    Extract<SellerAdminQueueResult, { ok: true }>
  >(dependencies, async (repository, session) => {
    const rows = await repository.listApplications(
      parsed.data,
      session,
    );

    if (rows.length > parsed.data.limit + 1) {
      throw new Error("Unexpected queue size");
    }

    const applications = rows.map(row =>
      applicantViewSchema.parse(row),
    );

    let previous = parsed.data.before;

    for (const application of applications) {
      const allowed = parsed.data.status
        ? application.status === parsed.data.status
        : application.status === "submitted" ||
          application.status === "underReview";

      if (!allowed ||
          (previous && application.applicationId >= previous)) {
        throw new Error("Invalid queue result");
      }

      previous = application.applicationId;
    }

    const hasMore = applications.length > parsed.data.limit;
    const page = applications.slice(0, parsed.data.limit);

    return {
      ok: true,
      applications: page,
      nextCursor: hasMore
        ? page[page.length - 1].applicationId
        : null,
    };
  });
}

export async function readSellerApplicationForAdmin(
  input: unknown,
  dependencies: AdminReadDependencies = {},
): Promise<SellerAdminDetailResult> {
  const parsed = adminDetailSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  return withSellerAdminRead<
    Extract<SellerAdminDetailResult, { ok: true }>
  >(dependencies, async (repository, session) => {
    const row = await repository.findReadableApplication(
      parsed.data.applicationId,
      session,
    );

    if (!row) {
      throw new SubmissionDenied("not_found");
    }

    const application = applicantViewSchema.parse(row);

    if (application.applicationId !== parsed.data.applicationId ||
        !adminReadStatus.safeParse(application.status).success) {
      throw new Error("Invalid application result");
    }

    return { ok: true, application };
  });
}

export function createSellerAdminReadRepository():
  AdminReadRepository {
  const base = createSellerReviewStartRepository();

  return {
    connect: base.connect,
    runTransaction: base.runTransaction,
    findAccountStatus: base.findAccountStatus,
    listActiveGrants: base.listActiveGrants,

    async listApplications(input, session) {
      const filter = {
        status: input.status ?? {
          $in: ["submitted", "underReview"],
        },
        ...(input.before
          ? { _id: { $lt: input.before } }
          : {}),
      };

      const rows = await SellerApplication.find(filter)
        .select(applicantProjection)
        .sort({ _id: -1 })
        .limit(input.limit + 1)
        .maxTimeMS(5000)
        .session(session);

      const result: SellerApplicationView[] = [];

      for (const row of rows) {
        result.push(projectApplication(row).application);
      }

      return result;
    },

    async findReadableApplication(applicationId, session) {
      const row = await SellerApplication.findOne({
        _id: applicationId,
        status: { $in: adminReadStatus.options },
      })
        .select(applicantProjection)
        .maxTimeMS(5000)
        .session(session);

      return row ? projectApplication(row).application : null;
    },
  };
}


const ownedFeedbackSchema = z.object({
  ownerId: objectId,
  applicationId: objectId,
  updatedAt: isoTimestamp,
  feedbackCodes: feedbackCodeList,
}).strict();

type FeedbackReadRepository = Pick<
  SellerApplicationServiceRepository,
  "connect" | "runTransaction" | "findAccountStatus"
> & {
  findOwnedFeedback(
    applicationId: string,
    userId: string,
    session: ClientSession,
  ): Promise<unknown | null>;
};

export function createSellerFeedbackReadRepository():
  FeedbackReadRepository {
  const base = createSellerApplicationServiceRepository();

  return {
    connect: base.connect,
    runTransaction: base.runTransaction,
    findAccountStatus: base.findAccountStatus,

    async findOwnedFeedback(applicationId, userId, session) {
      const row = await SellerApplication.findOne({
        _id: applicationId,
        userId,
        status: "needsInformation",
      }).select({
        _id: 1,
        userId: 1,
        updatedAt: 1,
        applicantFeedbackCodes: 1,
      }).session(session);

      return row ? {
        ownerId: row.userId.toString(),
        applicationId: row._id.toString(),
        updatedAt: row.updatedAt.toISOString(),
        feedbackCodes: row.applicantFeedbackCodes,
      } : null;
    },
  };
}

export async function readSellerApplicationFeedback(
  input: unknown,
  dependencies: {
    repository?: FeedbackReadRepository;
    resolveUserId?: () => Promise<unknown>;
  } = {},
): Promise<
  | {
      ok: true;
      applicationId: string;
      updatedAt: string;
      feedbackCodes: FeedbackCode[];
    }
  | { ok: false; code: Failure }
> {
  const parsed = adminDetailSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  try {
    const actor = objectId.safeParse(
      await (dependencies.resolveUserId ?? resolveUserId)(),
    );

    if (!actor.success) {
      return { ok: false, code: "unauthenticated" };
    }

    const repository =
      dependencies.repository ?? createSellerFeedbackReadRepository();

    await repository.connect();

    return await repository.runTransaction(async session => {
      if (await repository.findAccountStatus(actor.data, session) !== "active") {
        throw new SubmissionDenied("forbidden");
      }

      const raw = await repository.findOwnedFeedback(
        parsed.data.applicationId,
        actor.data,
        session,
      );

      if (!raw) {
        throw new SubmissionDenied("not_found");
      }

      const feedback = ownedFeedbackSchema.parse(raw);

      if (feedback.ownerId !== actor.data ||
          feedback.applicationId !== parsed.data.applicationId) {
        throw new SubmissionDenied("not_found");
      }

      return {
        ok: true as const,
        applicationId: feedback.applicationId,
        updatedAt: feedback.updatedAt,
        feedbackCodes: feedback.feedbackCodes,
      };
    });
  } catch (error) {
    return {
      ok: false,
      code: error instanceof SubmissionDenied
        ? error.code
        : "unavailable",
    };
  }
}
