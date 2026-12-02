import "server-only";

import { createHash } from "node:crypto";
import { Types, type ClientSession } from "mongoose";
import { z } from "zod";
import { isSellerApplicationTestEnabled } from "../auth/seller-application-test-gate";
import { canAccessPlatformRole } from "../auth/authorization-policy";
import {
  matchSellerAgreementAcceptance, sellerAgreementPublicationSchema, sellerAgreementRevisionSchema,
  type SellerAgreementPublication, type SellerAgreementRevisionRecord,
} from "../auth/seller-agreement-policy";
import { SellerAgreementAcceptance, SellerAgreementPublication as PublicationModel } from "../models/seller-agreement";
import { SellerVerificationSubjectRevision, sellerVerificationSubjectRecordSchema } from "../models/seller-verification-subject";
import {
  readTestAgreementPresentation, SellerTestAgreementPresentation, testAgreementPresentationId, TEST_PRESENTATION_VALIDITY_MS,
} from "../models/seller-test-agreement-presentation";
import {
  acceptSellerAgreement, parseStoredSellerAgreementAcceptance, prepareSellerAgreement,
} from "./seller-agreement-acceptance-service";
import {
  createSellerAgreementRevision, listSellerAgreementRevisions,
} from "./seller-agreement-management-service";
import {
  changeSellerAgreementPublication, createAgreementPublicationRepository, resolveEffectiveSellerAgreement,
} from "./seller-agreement-publication-service";
import { withAuthorizedSellerTestApplication, verificationWorkspaceEnabled, type WorkspaceRole } from "./seller-test-verification-workspace";
import { syntheticMarket } from "./seller-test-verification-fixture";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);
const sellerTypeSchema = z.enum(["individual", "business"]);
const sequence = z.string().regex(/^(0|[1-9][0-9]{0,15})$/).transform(Number).pipe(z.number().int().nonnegative());
const scopeSchema = z.strictObject({ sellerType: sellerTypeSchema, sequence });
const commandSchema = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("prepare"), applicationId: objectId }),
  z.strictObject({ action: z.literal("accept"), applicationId: objectId, presentationId: objectId, confirm: z.literal("yes") }),
  scopeSchema.extend({ action: z.literal("create"), confirm: z.literal("yes") }),
  scopeSchema.extend({ action: z.literal("publish"), revisionId: objectId, confirm: z.literal("yes") }),
  scopeSchema.extend({ action: z.literal("withdraw"), confirm: z.literal("yes") }),
]);

type SellerType = z.infer<typeof sellerTypeSchema>;
type ResolveActor = () => Promise<unknown>;
type Governance = NonNullable<NonNullable<Parameters<typeof resolveEffectiveSellerAgreement>[1]>["validateGovernance"]>;
type Presentation = NonNullable<NonNullable<Parameters<typeof prepareSellerAgreement>[1]>["preparePresentation"]>;
type PresentationContext = Parameters<Presentation>[0];

export type PreparedTestAgreement = Extract<Awaited<ReturnType<typeof prepareSellerAgreement>>, { ok: true }>;


function digest(text: string) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function syntheticId(...parts: (number | string)[]) {
  return digest(JSON.stringify([syntheticMarket, ...parts])).slice(0, 24);
}

function fixtureDocuments(sellerType: SellerType, version: number) {
  const label = sellerType === "business" ? "business" : "individual";
  const agreementText = `Non-binding synthetic agreement, version ${version}, for a fictional ${label} applicant. This document is only for exercising the test workflow.`;
  const feeTermsText = `Non-binding synthetic fee document, version ${version}. This fixture contains no fees, rates or payment obligations.`;
  return {
    agreementText, feeTermsText, agreementDigest: digest(agreementText), feeTermsDigest: digest(feeTermsText),
    agreementContentId: syntheticId("agreement-content", sellerType, version),
    feeTermsContentId: syntheticId("fee-content", sellerType, version),
  };
}

function usesFixtureDocuments(agreement: PresentationContext["agreement"]) {
  const fixture = fixtureDocuments(agreement.sellerType, agreement.agreementVersion);
  return agreement.marketId === syntheticMarket && agreement.language === "en" &&
    agreement.agreementContentId === fixture.agreementContentId && agreement.feeTermsContentId === fixture.feeTermsContentId &&
    agreement.agreementDigest === fixture.agreementDigest && agreement.feeTermsDigest === fixture.feeTermsDigest;
}

function decisionId(type: SellerType, action: "publish" | "withdraw", sequence: number) {
  return syntheticId("agreement-governance", type, action, sequence);
}

const validateGovernance: Governance = async ({ agreement, publication, evaluatedAt }, session) => {
  if (!isSellerApplicationTestEnabled(process.env) || !usesFixtureDocuments(agreement) ||
    publication.marketId !== syntheticMarket || publication.sellerType !== agreement.sellerType ||
    publication.action !== "publish" || publication.agreementRevisionId !== agreement.agreementRevisionId ||
    publication.agreementVersion !== agreement.agreementVersion || publication.actorUserId === agreement.authorUserId ||
    publication.governanceDecisionId !== decisionId(publication.sellerType, publication.action, publication.publicationSequence)) return null;

  const repository = createAgreementPublicationRepository();
  const publisher = publication.actorUserId;
  if (!canAccessPlatformRole({
    userId: publisher,
    accountStatus: await repository.findAccountStatus(publisher, session),
    requiredRole: "admin",
    grants: await repository.listActiveGrants(publisher, session),
  })) return null;

  return { validUntil: new Date(Date.parse(evaluatedAt) + 60_000).toISOString() };
};

function binding({ actorUserId, application, subject, agreement, publication }: PresentationContext) {
  return {
    userId: actorUserId, applicationId: application.applicationId, applicationVersion: application.applicationVersion,
    identityRevision: application.identityRevision, subjectRevision: subject.subjectRevision,
    applicationUpdatedAt: new Date(application.updatedAt),
    agreementRevisionId: agreement.agreementRevisionId, agreementVersion: agreement.agreementVersion,
    publicationId: publication.publicationId, publicationSequence: publication.publicationSequence,
    agreementDigest: agreement.agreementDigest, feeTermsDigest: agreement.feeTermsDigest,
  };
}

async function resolveSessionActor() {
  const { auth } = await import("../../../auth");
  return (await auth())?.user?.id;
}

export async function readTestAgreementManagement(
  sellerType: SellerType, resolveUserId?: ResolveActor, beforeVersion?: number,
) {
  if (!sellerTypeSchema.safeParse(sellerType).success || !await verificationWorkspaceEnabled()) return null;
  const result = await listSellerAgreementRevisions({
    marketId: syntheticMarket, sellerType, limit: 10,
    ...(beforeVersion === undefined ? {} : { beforeVersion }),
  }, { resolveUserId });

  if (!result.ok) return null;
  const revisions = result.revisions.filter(row => {
    const fixture = fixtureDocuments(sellerType, row.agreementVersion);
    return row.agreementDigest === fixture.agreementDigest && row.feeTermsDigest === fixture.feeTermsDigest;
  }).map(({ agreementRevisionId, agreementVersion, effectiveFrom, agreementDigest, feeTermsDigest }) => ({
    agreementRevisionId, agreementVersion, effectiveFrom, agreementDigest, feeTermsDigest,
  }));

  return {
    sellerType,
    revisions,
    nextBeforeVersion: result.nextBeforeVersion,
    latestPublication: result.latestPublication &&
      revisions.some(row => row.agreementRevisionId === result.latestPublication?.agreementRevisionId)
      ? result.latestPublication : null,
    sequence: result.latestPublication?.publicationSequence ?? 0,
  };
}

type Acceptance = NonNullable<ReturnType<typeof parseStoredSellerAgreementAcceptance>>;
type TestAgreementState = "current" | "unavailable" | "withdrawn" | "outdated" | "unaccepted" | "invalid";
type Subject = z.infer<typeof sellerVerificationSubjectRecordSchema>;

async function checkStoredAcceptance(
  acceptance: Acceptance, subject: Subject, agreement: SellerAgreementRevisionRecord,
  publication: SellerAgreementPublication, evaluatedAt: string, session: ClientSession,
  applicationUpdatedAt: string,
) {
  const {
    applicationId, applicationVersion, subjectRevision, userId, sourceApplicationUpdatedAt,
    sourceIdentityRevision: identityRevision, marketId, sellerType,
  } = subject;
  const match = matchSellerAgreementAcceptance({
    currentAgreement: agreement,
    currentSubject: {
      applicationId, applicationVersion, subjectRevision, userId, identityRevision, marketId, sellerType, sourceApplicationUpdatedAt,
    },
    acceptance, evaluatedAt,
  });
  if (!match.ok || subject.createdBy !== userId || !usesFixtureDocuments(agreement) || acceptance.signerUserId !== userId ||
    acceptance.signerAuthorityRecordId !== syntheticId("test-owner-authority", userId, acceptance.presentationRecordId) ||
    acceptance.noticeRecordId !== null || publication.action !== "publish" ||
    publication.agreementRevisionId !== agreement.agreementRevisionId ||
    publication.agreementVersion !== agreement.agreementVersion ||
    publication.sellerType !== sellerType || publication.marketId !== marketId ||
    publication.actorUserId === agreement.authorUserId ||
    publication.governanceDecisionId !== decisionId(sellerType, "publish", publication.publicationSequence) ||
    publication.recordedAt < agreement.effectiveFrom || acceptance.presentedAt < publication.recordedAt ||
    acceptance.acceptedAt > applicationUpdatedAt) return false;

  const proof = readTestAgreementPresentation(await SellerTestAgreementPresentation
    .findById(acceptance.presentationRecordId).session(session).lean());
  return proof !== null && proof.userId === userId && proof.applicationId === applicationId &&
    proof.applicationVersion === applicationVersion && proof.identityRevision === identityRevision &&
    proof.subjectRevision === subjectRevision && proof.agreementRevisionId === agreement.agreementRevisionId &&
    proof.agreementVersion === agreement.agreementVersion && proof.publicationId === publication.publicationId &&
    proof.publicationSequence === publication.publicationSequence && proof.agreementDigest === agreement.agreementDigest &&
    proof.feeTermsDigest === agreement.feeTermsDigest && proof.presentedAt === acceptance.presentedAt &&
    proof.applicationUpdatedAt >= sourceApplicationUpdatedAt && acceptance.acceptedAt < proof.validUntil;
}

const persistedId = z.instanceof(Types.ObjectId).transform(id => id.toHexString());
const persistedDate = z.date().transform(date => date.toISOString());
const historySubjectSchema = z.object({
  ...sellerVerificationSubjectRecordSchema.shape,
  applicationId: persistedId, userId: persistedId, createdBy: persistedId,
  sourceApplicationUpdatedAt: persistedDate,
});
const storedPublicationSchema = z.object({
  ...sellerAgreementPublicationSchema.shape, publicationId: z.undefined().optional(), _id: persistedId,
  agreementRevisionId: persistedId, actorUserId: persistedId, governanceDecisionId: persistedId, recordedAt: persistedDate,
}).transform(({ _id, ...fields }) => ({ ...fields, publicationId: _id }));

async function checkHistoricalAcceptance(
  acceptance: Acceptance, applicationUpdatedAt: string, evaluatedAt: string,
  repository: ReturnType<typeof createAgreementPublicationRepository>, session: ClientSession,
) {
  const proof = readTestAgreementPresentation(await SellerTestAgreementPresentation
    .findById(acceptance.presentationRecordId).session(session).lean());
  if (!proof) return false;
  const subject = historySubjectSchema.safeParse(await SellerVerificationSubjectRevision.findOne({
    applicationId: acceptance.applicationId, subjectRevision: acceptance.subjectRevision,
  }).session(session).lean());
  const revision = sellerAgreementRevisionSchema.safeParse(await repository.findCandidate(acceptance.agreementRevisionId, session));
  const publication = storedPublicationSchema.safeParse(await PublicationModel.findById(proof.publicationId).session(session).lean());
  if (!subject.success || !revision.success || !publication.success) return false;
  const record = sellerAgreementPublicationSchema.safeParse(publication.data);
  if (!record.success || !await checkStoredAcceptance(
    acceptance, subject.data, revision.data, record.data, evaluatedAt, session, applicationUpdatedAt,
  )) return false;

  // A later withdrawal or supersession must not invalidate an earlier valid receipt.
  const successor = await PublicationModel.findOne({
    marketId: acceptance.marketId, sellerType: acceptance.sellerType,
    publicationSequence: { $gt: record.data.publicationSequence },
  }).sort({ publicationSequence: 1 }).select({ recordedAt: 1 }).session(session).lean();
  return !successor || (successor.recordedAt instanceof Date && acceptance.acceptedAt <= successor.recordedAt.toISOString());
}

export async function readTestAgreementStatus(
  applicationId: string, role: WorkspaceRole, resolveUserId = resolveSessionActor as ResolveActor, transaction?: ClientSession,
) {
  try {
    return await withAuthorizedSellerTestApplication(applicationId, role, {
      resolveUserId, session: transaction,
    }, async ({ application, current }, session, accountRepository) => {
      const repository = createAgreementPublicationRepository();
      const scope = { marketId: syntheticMarket, sellerType: application.sellerType };
      const ownerActive = await accountRepository.findAccountStatus(application.userId, session) === "active";
      const effective = current && ownerActive ? await resolveEffectiveSellerAgreement(scope, {
        validateGovernance,
        repository: {
          ...repository,
          connect: async () => {},
          runTransaction: work => work(session),
        },
      }) : null;
      const evaluatedAt = effective?.ok ? effective.evaluatedAt : new Date().toISOString();
      let accepted: Acceptance | null = null;
      let corruptCurrent = false;

      if (current && effective?.ok) {
        const exact = await SellerAgreementAcceptance.findOne({
          applicationId, applicationVersion: application.applicationVersion, subjectRevision: current.subjectRevision,
          agreementRevisionId: effective.agreement.agreementRevisionId,
        }).session(session).lean();
        if (exact) {
          const candidate = parseStoredSellerAgreementAcceptance(exact);
          const publication = sellerAgreementPublicationSchema.safeParse(await repository.findLatestPublication(scope, session));
          if (candidate && publication.success && publication.data.publicationSequence === effective.publicationSequence &&
            await checkStoredAcceptance(candidate, current, effective.agreement, publication.data,
              evaluatedAt, session, application.updatedAt)) {
            accepted = candidate;
          } else {
            corruptCurrent = true;
          }
        }
      }

      const rows = await SellerAgreementAcceptance.find({
        applicationId, userId: application.userId, applicationVersion: application.applicationVersion, marketId: syntheticMarket,
      }).sort({ acceptedAt: -1, _id: -1 }).limit(10).maxTimeMS(5000).session(session).lean();

      const history = [];
      for (const row of rows) {
        const candidate = parseStoredSellerAgreementAcceptance(row);
        if (!candidate) continue;
        const isCurrent = candidate.acceptanceId === accepted?.acceptanceId;
        if (isCurrent || await checkHistoricalAcceptance(candidate, application.updatedAt, evaluatedAt, repository, session)) {
          history.push({
            receipt: candidate.acceptanceId, version: candidate.agreementVersion,
            acceptedAt: candidate.acceptedAt, current: isCurrent,
          });
        }
      }

      const state: TestAgreementState = corruptCurrent ? "invalid" : accepted ? "current" :
        effective?.ok ? history.length ? "outdated" : "unaccepted" :
        effective?.code === "withdrawn" ? "withdrawn" : "unavailable";
      const required = state === "outdated" || state === "unaccepted";
      const editable = application.status === "draft" || application.status === "needsInformation";
      return {
        state, updatedAt: application.updatedAt,
        version: effective?.ok && !corruptCurrent ? effective.agreement.agreementVersion : null,
        required,
        canPrepare: role === "applicant" && required && editable,
        history,
      };
    });
  } catch {
    return null;
  }
}

export async function changeTestAgreement(input: unknown, resolveUserId = resolveSessionActor) {
  const parsed = commandSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, code: "invalid" };
  if (!await verificationWorkspaceEnabled()) return { ok: false as const, code: "forbidden" };

  const command = parsed.data;
  try {
    if (command.action === "prepare") {
      const prepared = await prepareSellerAgreement({ applicationId: command.applicationId }, {
        resolveUserId, validateGovernance,
        preparePresentation: async (context, session) => {
          if (context.subject.marketId !== syntheticMarket || context.application.userId !== context.actorUserId ||
            !usesFixtureDocuments(context.agreement)) return null;
          const values = binding(context);
          const issuedAt = Date.parse(context.evaluatedAt);
          const presentationRecordId = testAgreementPresentationId(values, issuedAt);
          const existing = await SellerTestAgreementPresentation.findOne({ _id: presentationRecordId, ...values }).session(session).lean();
          const persisted = existing ? readTestAgreementPresentation(existing) : null;
          if (existing && !persisted) return null;
          const validUntil = persisted?.validUntil ?? new Date(issuedAt + TEST_PRESENTATION_VALIDITY_MS).toISOString();
          if (!existing) {
            await SellerTestAgreementPresentation.create([{
              _id: presentationRecordId, ...values, presentedAt: new Date(issuedAt), validUntil: new Date(validUntil),
            }], { session });
          }

          const fixture = fixtureDocuments(context.agreement.sellerType, context.agreement.agreementVersion);
          return { presentationRecordId, agreementText: fixture.agreementText, feeTermsText: fixture.feeTermsText, validUntil };
        },
      });
      return prepared.ok ? { ok: true as const, prepared } : prepared;
    }

    if (command.action === "accept") {
      const actor = objectId.safeParse(await resolveUserId());
      if (!actor.success) return { ok: false as const, code: "unauthenticated" };
      const { connectToDatabase } = await import("../db");
      await connectToDatabase();
      const row = readTestAgreementPresentation(await SellerTestAgreementPresentation.findOne({
        _id: command.presentationId, userId: actor.data, applicationId: command.applicationId,
      }).maxTimeMS(5000).lean());
      if (!row) return { ok: false as const, code: "forbidden" };

      return await acceptSellerAgreement({
        applicationId: command.applicationId, accept: true,
        expectedUpdatedAt: row.applicationUpdatedAt, expectedSubjectRevision: row.subjectRevision,
        expectedAgreementRevisionId: row.agreementRevisionId, expectedAgreementVersion: row.agreementVersion,
        expectedPublicationSequence: row.publicationSequence, expectedAgreementDigest: row.agreementDigest,
        expectedFeeTermsDigest: row.feeTermsDigest, presentationRecordId: command.presentationId,
      }, {
        resolveUserId: async () => actor.data,
        validateGovernance,
        authorizeAcceptance: async (context, session) => {
          if (context.subject.marketId !== syntheticMarket || context.application.userId !== actor.data ||
            !usesFixtureDocuments(context.agreement)) return null;

          const presentation = readTestAgreementPresentation(await SellerTestAgreementPresentation.findOne({
            _id: command.presentationId, ...binding(context), validUntil: { $gt: new Date(context.evaluatedAt) },
          }).session(session).lean());
          if (!presentation) return null;

          return {
            presentationRecordId: command.presentationId, signerUserId: actor.data,
            signerAuthorityRecordId: syntheticId("test-owner-authority", actor.data, command.presentationId),
            noticeRecordId: null, presentedAt: presentation.presentedAt, validUntil: presentation.validUntil,
          };
        },
      });
    }

    const { sellerType, sequence } = command;
    const market = { marketId: syntheticMarket, sellerType };
    if (command.action === "create") {
      const fixture = fixtureDocuments(sellerType, sequence + 1);
      const { agreementContentId, feeTermsContentId, agreementDigest, feeTermsDigest } = fixture;
      return await createSellerAgreementRevision({
        ...market, expectedVersion: sequence, language: "en", agreementContentId, feeTermsContentId,
        effectiveFrom: new Date(Date.now() + 5_000).toISOString(), changeReason: "Author approved fictional fixture",
      }, {
        resolveUserId,
        authorizeContent: async context => context.command.marketId === syntheticMarket &&
          context.command.sellerType === sellerType && context.proposedVersion === sequence + 1 &&
          context.command.agreementContentId === agreementContentId && context.command.feeTermsContentId === feeTermsContentId &&
          (!context.previous || usesFixtureDocuments(context.previous))
          ? { agreementContentId, feeTermsContentId, agreementDigest, feeTermsDigest,
              validUntil: new Date(Date.parse(context.evaluatedAt) + 60_000).toISOString() }
          : null,
      });
    }

    const governanceDecisionId = decisionId(sellerType, command.action, sequence + 1);
    return await changeSellerAgreementPublication({
      ...market, action: command.action, expectedSequence: sequence, governanceDecisionId,
      ...(command.action === "publish" ? { agreementRevisionId: command.revisionId } : {}),
      reason: command.action === "publish" ? "Publish approved fictional fixture" : "Withdraw approved fictional fixture",
    }, {
      resolveUserId,
      authorizeChange: async ({ publication, agreement }) => usesFixtureDocuments(agreement) &&
        publication.marketId === syntheticMarket && publication.sellerType === sellerType && publication.action === command.action &&
        publication.publicationSequence === sequence + 1 && publication.governanceDecisionId === governanceDecisionId &&
        publication.actorUserId !== agreement.authorUserId
        ? { validUntil: new Date(Date.parse(publication.recordedAt) + 60_000).toISOString() }
        : null,
    });
  } catch {
    return { ok: false as const, code: "unavailable" };
  }
}
