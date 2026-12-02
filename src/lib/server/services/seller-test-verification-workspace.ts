import "server-only";

import type { ClientSession } from "mongoose";
import { z } from "zod";
import { canAccessPlatformRole } from "../auth/authorization-policy";
import { isSellerApplicationTestEnabled } from "../auth/seller-application-test-gate";
import { sellerVerificationPolicySchema } from "../auth/seller-verification-policy";
import { sellerVerificationSubjectRecordSchema } from "../models/seller-verification-subject";
import {
  sellerVerificationEvidenceRecordSchema,
  sellerVerificationEvidenceReviewSchema,
} from "../models/seller-verification-evidence";
import { assessSellerVerification } from "./seller-verification-assessment-service";
import { createEvidenceReviewRepository, reviewSellerVerificationEvidence } from "./seller-verification-evidence-review-service";
import { submitSellerVerificationEvidence } from "./seller-verification-evidence-submission-service";
import { createPublicationRepository } from "./seller-verification-publication-service";
import { ensureSellerVerificationSubject } from "./seller-verification-subject-service";
import {
  fixtureAsset, fixtureChoices, fixtureGovernance, fixtureReviewReferences,
  recognizesFixtureAsset, syntheticMarket, verificationFixture,
} from "./seller-test-verification-fixture";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);
const timestamp = z.iso.datetime({ precision: 3 });
const requirementId = z.enum(["synthetic-identity", "synthetic-business"]);
const target = z.strictObject({ applicationId: objectId, expectedUpdatedAt: timestamp });

const reviewReasons = { accepted: "fixture-matches", rejected: "replace-fixture", revoked: "invalidate-fixture" } as const;

const commandSchema = z.discriminatedUnion("action", [
  target.extend({ action: z.literal("subject"), marketId: z.literal(syntheticMarket) }),
  target.extend({ action: z.literal("evidence"), requirementId, fixture: z.enum(fixtureChoices) }),
  target.extend({
    action: z.literal("review"), requirementId,
    decision: z.enum(["accepted", "rejected", "revoked"]),
    reason: z.enum(["fixture-matches", "replace-fixture", "invalidate-fixture"]), confirm: z.literal("yes"),
  }),
]);

const applicationSchema = z.strictObject({
  applicationId: objectId,
  userId: objectId,
  applicationVersion: z.number().int().positive(),
  identityRevision: z.number().int().positive(),
  verificationSubjectRevision: z.number().int().nonnegative(),
  sellerType: sellerVerificationPolicySchema.shape.sellerType,
  status: z.enum(["draft", "submitted", "underReview", "needsInformation", "approved", "rejected", "withdrawn"]),
  updatedAt: timestamp,
});

export type WorkspaceRole = "applicant" | "admin";
type Dependencies = { resolveUserId?: () => Promise<unknown>; now?: () => Date };
type ReadDependencies = Dependencies & { session?: ClientSession };
const replaceable = new Set(["missing", "rejected", "revoked", "expired", "stale"]);

async function resolveUserId() {
  const { auth } = await import("../../../auth");
  return (await auth())?.user?.id;
}

export async function verificationWorkspaceEnabled() {
  if (!isSellerApplicationTestEnabled(process.env)) return false;
  const { env } = await import("../env");
  return env.MONGODB_URI === process.env.MONGODB_URI;
}

async function authorizedApplication(
  applicationId: string, role: WorkspaceRole, userId: string,
  repository: ReturnType<typeof createEvidenceReviewRepository>, session: ClientSession,
) {
  const accountStatus = await repository.findAccountStatus(userId, session);
  if (accountStatus !== "active") return null;
  if (role === "admin" && !canAccessPlatformRole({
    accountStatus, userId, requiredRole: "admin",
    grants: await repository.listActiveGrants(userId, session),
  })) return null;

  const raw = await repository.findReviewApplication(applicationId, session);
  if (!raw) return null;
  const application = applicationSchema.parse(raw);
  if (application.applicationId !== applicationId ||
    (role === "applicant" ? application.userId !== userId : application.status === "draft")) return null;

  const record = await repository.findLatestSubject(applicationId, session);
  const subject = record ? sellerVerificationSubjectRecordSchema.parse(record) : null;
  if (subject && subject.marketId !== syntheticMarket) return null;
  const current = subject && subject.userId === application.userId && subject.createdBy === application.userId &&
    subject.applicationId === applicationId && subject.applicationVersion === application.applicationVersion &&
    subject.sourceIdentityRevision === application.identityRevision && subject.sellerType === application.sellerType &&
    subject.subjectRevision === application.verificationSubjectRevision &&
    subject.sourceApplicationUpdatedAt <= application.updatedAt ? subject : null;

  return { application, current, userId, subjectExists: subject !== null || application.verificationSubjectRevision > 0 };
}

export async function withAuthorizedSellerTestApplication<T>(
  applicationId: string, role: WorkspaceRole, dependencies: ReadDependencies,
  work: (data: NonNullable<Awaited<ReturnType<typeof authorizedApplication>>>, session: ClientSession,
    repository: ReturnType<typeof createEvidenceReviewRepository>) => Promise<T>,
): Promise<T | null> {
  if (!objectId.safeParse(applicationId).success || !await verificationWorkspaceEnabled()) return null;
  const actor = objectId.safeParse(await (dependencies.resolveUserId ?? resolveUserId)());
  if (!actor.success) return null;
  const repository = createEvidenceReviewRepository();
  const read = async (session: ClientSession) => {
    const data = await authorizedApplication(applicationId, role, actor.data, repository, session);
    return data ? work(data, session, repository) : null;
  };
  if (dependencies.session) {
    if (!dependencies.session.inTransaction()) throw new Error("Transaction required");
    return read(dependencies.session);
  }
  await repository.connect();
  return repository.runTransaction(read);
}

async function loadWorkspace(applicationId: string, role: WorkspaceRole, dependencies: ReadDependencies) {
  return withAuthorizedSellerTestApplication(applicationId, role, dependencies, async (snapshot, session, repository) => {
    const { application, current, userId } = snapshot;
    if (current && role === "admin" && application.userId === userId) return null;
    const validateGovernance = fixtureGovernance(createPublicationRepository());
    const fixture = verificationFixture(application.sellerType);
    const requirements = [];
    if (current) {
      for (const { requirementId } of fixture.policy.requirements) {
        const evidenceScope = {
          applicationId,
          applicationVersion: application.applicationVersion,
          subjectRevision: current.subjectRevision,
          policyId: fixture.policy.policyId,
          policyRevision: fixture.policy.policyRevision,
          requirementId,
        };
        const row = await repository.findLatestEvidence(evidenceScope, session);
        const evidence = row ? sellerVerificationEvidenceRecordSchema.parse(row) : null;
        if (evidence && (!recognizesFixtureAsset(evidence) || evidence.userId !== application.userId ||
          evidence.submittedBy !== application.userId ||
          Object.keys(evidenceScope).some(key => {
            const field = key as keyof typeof evidenceScope;
            return evidence[field] !== evidenceScope[field];
          }))) return null;
        const reviewRow = evidence ? await repository.findLatestReview(evidence.evidenceId, session) : null;
        const review = reviewRow ? sellerVerificationEvidenceReviewSchema.parse(reviewRow) : null;
        requirements.push({ evidenceScope, evidence, review });
      }
    }
    const assessment = current ? await assessSellerVerification({ applicationId }, {
      repository: {
        ...repository,
        connect: async () => {},
        runTransaction: work => work(session),
      },
      resolveUserId: async () => userId,
      validateGovernance,
      authorizeAssessment: async context => context.actorUserId === userId &&
        context.actorRole === role && context.subject.marketId === syntheticMarket &&
        context.subject.applicationId === applicationId &&
        context.subject.subjectRevision === current.subjectRevision,
      validateAcceptedEvidence: async ({ subject, evidence, review, requirement }) => {
        const refs = fixtureReviewReferences(evidence, "accepted");
        return subject.marketId === syntheticMarket && evidence.applicationId === applicationId &&
          evidence.requirementId === requirement.requirementId && recognizesFixtureAsset(evidence) &&
          review.reviewerUserId !== evidence.userId && review.sourceRecordId === refs.sourceRecordId &&
          review.sourceVersion === refs.sourceVersion && review.rationaleRecordId === refs.rationaleRecordId;
      },
    }) : null;

    if (assessment?.ok && (assessment.updatedAt !== application.updatedAt ||
      assessment.policyId !== fixture.policy.policyId ||
      assessment.subjectRevision !== current?.subjectRevision)) return null;

    return { ...snapshot, fixture, requirements, assessment, validateGovernance };
  });
}

export async function readTestVerificationWorkspace(
  applicationId: string, role: WorkspaceRole, dependencies: ReadDependencies = {},
) {
  try {
    const data = await loadWorkspace(applicationId, role, dependencies);
    if (!data) return null;
    const { application, current, assessment, fixture, requirements } = data;
    const editable = application.status === "draft" || application.status === "needsInformation";
    return {
      applicationId,
      updatedAt: application.updatedAt,
      sellerType: application.sellerType,
      marketId: syntheticMarket,
      canEstablish: role === "applicant" && editable && !current,
      editable,
      subjectRevision: current?.subjectRevision ?? null,
      subjectStale: !current && data.subjectExists,
      policyRevision: assessment?.ok ? assessment.policyRevision : null,
      publicationSequence: assessment?.ok ? assessment.publicationSequence : null,
      evidenceRequirementsMet: assessment?.ok && assessment.evidenceRequirementsMet,
      requirements: assessment?.ok ? assessment.requirements.map(status => {
        const record = requirements.find(item => item.evidenceScope.requirementId === status.requirementId);
        if (!record) throw new Error("Unexpected fixture requirement");
        const { evidence, review } = record;
        return {
          ...status,
          evidenceRevision: evidence?.evidenceRevision ?? null,
          expiresAt: review?.expiresAt ?? null,
          canSubmit: role === "applicant" && editable && replaceable.has(status.status),
          fixtures: evidence ? fixtureChoices.filter(choice => fixtureAsset(evidence, choice) !== evidence.assetRecordId) : [...fixtureChoices],
          canDecide: role === "admin" && application.status === "underReview" && status.status === "pending",
          canRevoke: role === "admin" && (application.status === "underReview" || application.status === "needsInformation") && review?.status === "accepted",
        };
      }) : [],
      policyAvailable: assessment?.ok && assessment.policyId === fixture.policy.policyId,
    };
  } catch {
    return null;
  }
}

export async function changeTestVerification(input: unknown, dependencies: Dependencies = {}) {
  const parsed = commandSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, code: "invalid" };
  const command = parsed.data;
  if (command.action === "review" && command.reason !== reviewReasons[command.decision]) {
    return { ok: false as const, code: "invalid" };
  }

  try {
    const role = command.action === "review" ? "admin" : "applicant";
    const data = await loadWorkspace(command.applicationId, role, dependencies);
    if (!data) return { ok: false as const, code: "forbidden" };
    const { application, current, userId, assessment, requirements, validateGovernance } = data;
    if (application.updatedAt !== command.expectedUpdatedAt) return { ok: false as const, code: "conflict" };
    const actor = { resolveUserId: async () => userId };

    if (command.action === "subject") {
      return await ensureSellerVerificationSubject({
        applicationId: command.applicationId,
        expectedUpdatedAt: command.expectedUpdatedAt,
        marketId: command.marketId,
        expectedSubjectRevision: application.verificationSubjectRevision,
      }, {
        ...actor,
        authorizeMarket: async scope => scope.marketId === syntheticMarket && scope.userId === userId &&
          scope.applicationId === application.applicationId && scope.identityRevision === application.identityRevision &&
          scope.sellerType === application.sellerType,
      });
    }
    if (!current || !assessment?.ok) return { ok: false as const, code: "policy_unavailable" };

    const row = requirements.find(item => item.evidenceScope.requirementId === command.requirementId);
    const status = assessment.requirements.find(item => item.requirementId === command.requirementId)?.status;
    if (!row || !status) return { ok: false as const, code: "invalid" };

    const common = {
      applicationId: command.applicationId,
      expectedUpdatedAt: command.expectedUpdatedAt,
      expectedSubjectRevision: current.subjectRevision,
      expectedPolicyId: assessment.policyId,
      expectedPolicyRevision: assessment.policyRevision,
      expectedPublicationSequence: assessment.publicationSequence,
      requirementId: command.requirementId,
    };
    const { evidence, review } = row;

    if (command.action === "evidence") {
      if (!replaceable.has(status)) return { ok: false as const, code: "conflict" };
      const assetRecordId = fixtureAsset({ ...row.evidenceScope, userId }, command.fixture);
      return await submitSellerVerificationEvidence({
        ...common, assetRecordId, expectedEvidenceRevision: evidence?.evidenceRevision ?? 0,
      }, {
        ...actor,
        validateGovernance,
        authorizeSubmission: async scope => scope.marketId === syntheticMarket && scope.userId === userId &&
          scope.applicationId === common.applicationId && scope.subjectRevision === common.expectedSubjectRevision &&
          scope.policyId === common.expectedPolicyId && scope.policyRevision === common.expectedPolicyRevision &&
          scope.requirementId === command.requirementId && scope.assetRecordId === assetRecordId &&
          scope.assetRecordId === fixtureAsset(scope, command.fixture),
      });
    }

    if (!evidence || (command.decision === "revoked" ? review?.status !== "accepted" : status !== "pending")) {
      return { ok: false as const, code: "conflict" };
    }
    const references = fixtureReviewReferences(evidence, command.decision);
    const now = dependencies.now?.() ?? new Date();
    return await reviewSellerVerificationEvidence({
      ...common,
      expectedPublicationSequence: command.decision === "revoked" ? null : common.expectedPublicationSequence,
      evidenceId: evidence.evidenceId,
      expectedEvidenceRevision: evidence.evidenceRevision,
      expectedReviewSequence: review?.reviewSequence ?? 0,
      status: command.decision,
      ...references,
      expiresAt: command.decision === "accepted" && command.requirementId === "synthetic-identity"
        ? new Date(now.getTime() + 7 * 86_400_000).toISOString() : null,
    }, {
      ...actor,
      now: dependencies.now,
      validateGovernance,
      authorizeReview: async context => context.subject.marketId === syntheticMarket &&
        context.application.applicationId === common.applicationId && context.application.userId !== userId &&
        context.review.reviewerUserId === userId && context.evidence.evidenceId === evidence.evidenceId &&
        context.evidence.assetRecordId === evidence.assetRecordId && recognizesFixtureAsset(context.evidence) &&
        context.review.status === command.decision && context.review.sourceRecordId === references.sourceRecordId &&
        context.review.sourceVersion === references.sourceVersion && context.review.rationaleRecordId === references.rationaleRecordId,
    });
  } catch {
    return { ok: false as const, code: "unavailable" };
  }
}
