import "server-only";

import { createHash } from "node:crypto";
import { z } from "zod";
import { isSellerApplicationTestEnabled } from "../auth/seller-application-test-gate";
import { canAccessPlatformRole } from "../auth/authorization-policy";
import { SellerAgreementAcceptance } from "../models/seller-agreement";
import { SellerTestAgreementPresentation } from "../models/seller-test-agreement-presentation";
import {
  acceptSellerAgreement, prepareSellerAgreement,
} from "./seller-agreement-acceptance-service";
import {
  createSellerAgreementRevision, listSellerAgreementRevisions,
} from "./seller-agreement-management-service";
import {
  changeSellerAgreementPublication, createAgreementPublicationRepository, resolveEffectiveSellerAgreement,
} from "./seller-agreement-publication-service";
import { readTestVerificationWorkspace, verificationWorkspaceEnabled } from "./seller-test-verification-workspace";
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
const validityPeriod = 15 * 60_000;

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

export async function readTestAgreementStatus(applicationId: string, role: "applicant" | "admin", resolveUserId = resolveSessionActor) {
  try {
    const verification = await readTestVerificationWorkspace(applicationId, role, { resolveUserId });
    if (!verification) return null;
    const actor = objectId.safeParse(await resolveUserId());
    if (!actor.success) return null;
    const type = verification.sellerType;
    const effective = verification.subjectRevision === null ? null : await resolveEffectiveSellerAgreement({
      marketId: syntheticMarket, sellerType: type,
    }, { validateGovernance });

    const rows = await SellerAgreementAcceptance.find({
      applicationId,
      marketId: syntheticMarket,
      ...(role === "applicant" ? { userId: actor.data } : {}),
    }).select({
      _id: 1, sellerType: 1, agreementRevisionId: 1, agreementVersion: 1, agreementDigest: 1,
      feeTermsDigest: 1, subjectRevision: 1, presentationRecordId: 1, acceptedAt: 1,
    }).sort({ acceptedAt: -1, _id: -1 }).limit(10).maxTimeMS(5000).lean();

    const history = [];
    for (const row of rows) {
      const sellerType = sellerTypeSchema.safeParse(row.sellerType);
      if (!sellerType.success) continue;
      const fixture = fixtureDocuments(sellerType.data, row.agreementVersion);
      if (row.agreementDigest !== fixture.agreementDigest || row.feeTermsDigest !== fixture.feeTermsDigest) continue;
      const issued = await SellerTestAgreementPresentation.exists({
        _id: row.presentationRecordId, applicationId, agreementRevisionId: row.agreementRevisionId,
        agreementDigest: row.agreementDigest, feeTermsDigest: row.feeTermsDigest,
        ...(role === "applicant" ? { userId: actor.data } : {}),
      });
      if (!issued) continue;

      history.push({
        receipt: row._id.toString(), version: row.agreementVersion, acceptedAt: row.acceptedAt.toISOString(),
        current: effective?.ok === true && row.agreementRevisionId.toString() === effective.agreement.agreementRevisionId &&
          row.subjectRevision === verification.subjectRevision,
      });
    }

    const { editable, subjectRevision } = verification;
    const required = effective?.ok === true && !history.some(row => row.current);
    return {
      version: effective?.ok ? effective.agreement.agreementVersion : null,
      required,
      canPrepare: role === "applicant" && required && editable && subjectRevision !== null,
      history,
    };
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
          const presentationRecordId = syntheticId("presentation", JSON.stringify(values), Math.floor(issuedAt / validityPeriod));
          const existing = await SellerTestAgreementPresentation.findOne({ _id: presentationRecordId, ...values }).session(session).lean();
          const validUntil = existing?.validUntil ?? new Date(issuedAt + validityPeriod);
          if (!existing) {
            await SellerTestAgreementPresentation.create([{
              _id: presentationRecordId, ...values, presentedAt: new Date(issuedAt), validUntil,
            }], { session });
          }

          const fixture = fixtureDocuments(context.agreement.sellerType, context.agreement.agreementVersion);
          return { presentationRecordId, agreementText: fixture.agreementText, feeTermsText: fixture.feeTermsText, validUntil: validUntil.toISOString() };
        },
      });
      return prepared.ok ? { ok: true as const, prepared } : prepared;
    }

    if (command.action === "accept") {
      const actor = objectId.safeParse(await resolveUserId());
      if (!actor.success) return { ok: false as const, code: "unauthenticated" };
      const { connectToDatabase } = await import("../db");
      await connectToDatabase();
      const row = await SellerTestAgreementPresentation.findOne({
        _id: command.presentationId, userId: actor.data, applicationId: command.applicationId,
      }).maxTimeMS(5000).lean();
      if (!row) return { ok: false as const, code: "forbidden" };

      return await acceptSellerAgreement({
        applicationId: command.applicationId, accept: true,
        expectedUpdatedAt: row.applicationUpdatedAt.toISOString(), expectedSubjectRevision: row.subjectRevision,
        expectedAgreementRevisionId: row.agreementRevisionId.toString(), expectedAgreementVersion: row.agreementVersion,
        expectedPublicationSequence: row.publicationSequence, expectedAgreementDigest: row.agreementDigest,
        expectedFeeTermsDigest: row.feeTermsDigest, presentationRecordId: command.presentationId,
      }, {
        resolveUserId: async () => actor.data,
        validateGovernance,
        authorizeAcceptance: async (context, session) => {
          if (context.subject.marketId !== syntheticMarket || context.application.userId !== actor.data ||
            !usesFixtureDocuments(context.agreement)) return null;

          const presentation = await SellerTestAgreementPresentation.findOne({
            _id: command.presentationId, ...binding(context), validUntil: { $gt: new Date(context.evaluatedAt) },
          }).session(session).lean();
          if (!presentation) return null;

          return {
            presentationRecordId: command.presentationId, signerUserId: actor.data,
            signerAuthorityRecordId: syntheticId("test-owner-authority", actor.data, command.presentationId),
            noticeRecordId: null, presentedAt: presentation.presentedAt.toISOString(), validUntil: presentation.validUntil.toISOString(),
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
