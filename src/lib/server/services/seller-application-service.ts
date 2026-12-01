import "server-only";

import mongoose, { type ClientSession } from "mongoose";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { SellerApplication } from "../models/seller-application";
import { UserAccount } from "../models/user-account";
import { AuditEvent } from "../models/audit-event";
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
