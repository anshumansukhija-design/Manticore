import "server-only";

import {
  createHash,
  randomUUID,
} from "node:crypto";

import { isDeepStrictEqual } from "node:util";
import { Types, type ClientSession } from "mongoose";
import { z } from "zod";

import {
  sellerAgreementRevisionSchema,
  sellerAgreementAcceptanceSchema,
  sellerAgreementPublicationSchema,
  selectPublishedSellerAgreement,
  matchSellerAgreementAcceptance,
  type SellerAgreementRevisionRecord,
  type SellerAgreementPublication as Publication,
} from "../auth/seller-agreement-policy";

import {
  sellerVerificationPolicySchema,
} from "../auth/seller-verification-policy";

import {
  sellerVerificationSubjectRecordSchema,
} from "../models/seller-verification-subject";

import {
  SellerAgreementAcceptance,
} from "../models/seller-agreement";

import { AuditEvent } from "../models/audit-event";

import {
  createEvidenceSubmissionRepository,
  type EvidenceSubmissionRepository,
} from "./seller-verification-evidence-submission-service";

import {
  createAgreementPublicationRepository,
  resolveEffectiveSellerAgreement,
  type AgreementPublicationRepository,
} from "./seller-agreement-publication-service";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);

const revision = z.number()
  .int().positive().max(Number.MAX_SAFE_INTEGER);

const sequence = z.number()
  .int().min(0).max(Number.MAX_SAFE_INTEGER);

const digest = z.string().regex(/^[a-f0-9]{64}$/);

const timestamp = z.string().refine(value => {
  try {
    return new Date(value).toISOString() === value;
  } catch {
    return false;
  }
});

const applicationSchema = z.object({
  applicationId: objectId,
  userId: objectId,
  applicationVersion: revision,
  identityRevision: revision,
  verificationSubjectRevision: sequence,

  sellerType:
    sellerVerificationPolicySchema.shape.sellerType,

  status: z.enum([
    "draft", "submitted", "underReview",
    "needsInformation", "approved",
    "rejected", "withdrawn",
  ]),

  updatedAt: timestamp,
}).strict();

const prepareSchema = z.object({
  applicationId: objectId,
}).strict();

const acceptSchema = prepareSchema.extend({
  expectedUpdatedAt: timestamp,
  expectedSubjectRevision: revision,
  expectedAgreementRevisionId: objectId,
  expectedAgreementVersion: revision,
  expectedPublicationSequence: revision,
  expectedAgreementDigest: digest,
  expectedFeeTermsDigest: digest,
  presentationRecordId: objectId,

  // Explicit assent is required. A read or page visit
  // must never constitute agreement acceptance.
  accept: z.literal(true),
}).strict();

const effectiveSchema = z.object({
  ok: z.literal(true),
  agreement: sellerAgreementRevisionSchema,
  publicationSequence: revision,
  evaluatedAt: timestamp,
}).strict();

const documentText = z.string().min(1).refine(
  value =>
    value.trim().length > 0 &&
    Buffer.byteLength(value, "utf8") <= 262_144 &&
    !value.includes("\u0000"),
);

const presentationSchema = z.object({
  presentationRecordId: objectId,
  agreementText: documentText,
  feeTermsText: documentText,
  validUntil: timestamp,
}).strict();

const acceptanceEvidenceSchema = z.object({
  presentationRecordId: objectId,
  signerUserId: objectId,
  signerAuthorityRecordId: objectId,
  noticeRecordId: objectId.nullable(),
  presentedAt: timestamp,
  validUntil: timestamp,
}).strict();

type Application = z.infer<typeof applicationSchema>;

type Subject = z.infer<
  typeof sellerVerificationSubjectRecordSchema
>;

type Agreement = SellerAgreementRevisionRecord;

type Acceptance = z.infer<
  typeof sellerAgreementAcceptanceSchema
>;

type AcceptCommand = z.infer<typeof acceptSchema>;

type Scope = Pick<
  Agreement,
  "marketId" | "sellerType"
>;

type AcceptanceScope = Pick<
  Acceptance,
  "applicationId" |
  "applicationVersion" |
  "subjectRevision" |
  "agreementRevisionId"
>;

type GovernanceValidator = NonNullable<
  NonNullable<
    Parameters<
      typeof resolveEffectiveSellerAgreement
    >[1]
  >["validateGovernance"]
>;

type EffectiveResult = Awaited<
  ReturnType<typeof resolveEffectiveSellerAgreement>
>;

type Effective = z.infer<typeof effectiveSchema>;

type Failure =
  | "invalid"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "subject_stale"
  | "agreement_unavailable"
  | "authorization_required"
  | "authorization_denied"
  | "content_mismatch"
  | "already_accepted"
  | "unavailable";

type Result<T> =
  | ({ ok: true } & T)
  | { ok: false; code: Failure };

export type AgreementAcceptanceRepository = Pick<
  EvidenceSubmissionRepository,
  "connect" |
  "runTransaction" |
  "findAccountStatus" |
  "findApplication" |
  "findLatestSubject" |
  "contendMarket" |
  "advanceApplication"
> & Pick<
  AgreementPublicationRepository,
  "findLatestPublication"
> & {
  resolveAgreement(
    scope: Scope,
    validateGovernance: GovernanceValidator,
    clock: () => Date,
    session: ClientSession,
  ): Promise<EffectiveResult>;

  findAcceptance(
    scope: AcceptanceScope,
    session: ClientSession,
  ): Promise<unknown | null>;

  appendAcceptance(
    record: Acceptance,
    session: ClientSession,
  ): Promise<void>;

  appendAcceptanceAudit(
    record: Acceptance,
    requestId: string,
    session: ClientSession,
  ): Promise<void>;
};

type Context = Readonly<{
  actorUserId: string;
  application: Readonly<Application>;
  subject: Readonly<Subject>;
  agreement: Readonly<Agreement>;
  publication: Readonly<Publication>;
  evaluatedAt: string;
  requestId: string;
}>;

/**
 * Trusted content/presentation adapter.
 *
 * Enforce exact applicant and market access.
 * Retrieve actual immutable document content.
 * Prepare a presentation record bound to this exact
 * actor, subject, revision, publication and digests.
 *
 * Preparation is NOT proof of delivery or assent.
 * Any adapter writes must use the supplied transaction.
 * Transaction retries must not cause external effects.
 */
type PreparePresentation = (
  context: Context,
  session: ClientSession,
) => Promise<unknown>;

/**
 * Trusted acceptance adapter.
 *
 * Independently verify the genuine presentation record,
 * displayed document versions, express acceptance,
 * signer authority, applicable notice, required
 * authentication evidence and revocation ordering.
 *
 * Never authorize solely from client-supplied IDs,
 * a checkbox or an arbitrary boolean.
 *
 * No production default is installed.
 */
type AuthorizeAcceptance = (
  context: Context & Readonly<{
    command: Readonly<AcceptCommand>;
  }>,
  session: ClientSession,
) => Promise<unknown>;

type CommonDependencies = {
  repository?: AgreementAcceptanceRepository;
  resolveUserId?: () => Promise<unknown>;
  validateGovernance?: GovernanceValidator;
  now?: () => Date;
};

class Denied extends Error {
  constructor(readonly code: Failure) {
    super(code);
  }
}

async function resolveActor(): Promise<unknown> {
  const { auth } = await import("../../../auth");
  const session = await auth();

  return (
    session?.user as { id?: unknown } | undefined
  )?.id;
}

function failure(error: unknown): {
  ok: false;
  code: Failure;
} {
  const duplicate =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000;

  return {
    ok: false,
    code: error instanceof Denied
      ? error.code
      : duplicate ? "conflict" : "unavailable",
  };
}

function hash(text: string) {
  return createHash("sha256")
    .update(text, "utf8")
    .digest("hex");
}

async function loadCurrent(
  applicationId: string,
  actorUserId: string,
  repository: AgreementAcceptanceRepository,
  validateGovernance: GovernanceValidator,
  clock: () => Date,
  session: ClientSession,
) {
  if (
    await repository.findAccountStatus(
      actorUserId, session,
    ) !== "active"
  ) {
    throw new Denied("forbidden");
  }

  const rawApplication =
    await repository.findApplication(
      applicationId, actorUserId, session,
    );

  if (rawApplication === null) {
    throw new Denied("not_found");
  }

  const application =
    applicationSchema.parse(rawApplication);

  if (
    application.applicationId !== applicationId ||
    application.userId !== actorUserId
  ) {
    throw new Denied("not_found");
  }

  if (![
    "draft", "needsInformation",
  ].includes(application.status)) {
    throw new Denied("conflict");
  }

  const rawSubject =
    await repository.findLatestSubject(
      applicationId, session,
    );

  if (rawSubject === null) {
    throw new Denied("subject_stale");
  }

  const subject =
    sellerVerificationSubjectRecordSchema.parse(
      rawSubject,
    );

  if (
    subject.applicationId !== application.applicationId ||
    subject.applicationVersion !== application.applicationVersion ||
    subject.userId !== application.userId ||
    subject.subjectRevision !== application.verificationSubjectRevision ||
    subject.sourceIdentityRevision !== application.identityRevision ||
    subject.sellerType !== application.sellerType ||
    Date.parse(subject.sourceApplicationUpdatedAt) >
      Date.parse(application.updatedAt)
  ) {
    throw new Denied("subject_stale");
  }

  const scope = {
    marketId: subject.marketId,
    sellerType: subject.sellerType,
  };

  const result =
    await repository.resolveAgreement(
      scope,
      validateGovernance,
      clock,
      session,
    );

  if (!result.ok) {
    throw new Denied("agreement_unavailable");
  }

  const effective = effectiveSchema.parse(result);

  const rawPublication =
    await repository.findLatestPublication(
      scope, session,
    );

  const publication =
    sellerAgreementPublicationSchema.parse(
      rawPublication,
    );

  const selected =
    selectPublishedSellerAgreement({
      scope,
      latestPublication: publication,
      candidate: effective.agreement,
      evaluatedAt: effective.evaluatedAt,
    });

  if (
    !selected.ok ||
    publication.publicationSequence !==
      effective.publicationSequence ||
    Date.parse(effective.evaluatedAt) <
      Date.parse(subject.sourceApplicationUpdatedAt)
  ) {
    throw new Denied("agreement_unavailable");
  }

  return {
    application,
    subject,
    effective,
    publication,
    scope,
  };
}

type Current = Awaited<
  ReturnType<typeof loadCurrent>
>;

function makeContext(
  current: Current,
  actorUserId: string,
  requestId: string,
): Context {
  return Object.freeze({
    actorUserId,

    application:
      Object.freeze({ ...current.application }),

    subject:
      Object.freeze({ ...current.subject }),

    agreement:
      Object.freeze({ ...current.effective.agreement }),

    publication:
      Object.freeze({ ...current.publication }),

    evaluatedAt:
      current.effective.evaluatedAt,

    requestId,
  });
}

function acceptanceScope(
  current: Current,
): AcceptanceScope {
  return {
    applicationId:
      current.application.applicationId,

    applicationVersion:
      current.application.applicationVersion,

    subjectRevision:
      current.subject.subjectRevision,

    agreementRevisionId:
      current.effective.agreement.agreementRevisionId,
  };
}

function subjectBinding(current: Current) {
  return {
    applicationId:
      current.application.applicationId,

    applicationVersion:
      current.application.applicationVersion,

    subjectRevision:
      current.subject.subjectRevision,

    identityRevision:
      current.application.identityRevision,

    userId:
      current.application.userId,

    marketId:
      current.subject.marketId,

    sellerType:
      current.subject.sellerType,

    sourceApplicationUpdatedAt:
      current.subject.sourceApplicationUpdatedAt,
  };
}

async function requireUnaccepted(
  current: Current,
  repository: AgreementAcceptanceRepository,
  session: ClientSession,
) {
  const existing =
    await repository.findAcceptance(
      acceptanceScope(current),
      session,
    );

  if (existing === null) {
    return;
  }

  const matched =
    matchSellerAgreementAcceptance({
      currentAgreement: current.effective.agreement,
      currentSubject: subjectBinding(current),
      acceptance: existing,
      evaluatedAt: current.effective.evaluatedAt,
    });

  if (!matched.ok) {
    throw new Error("Invalid acceptance history");
  }

  // This denotes a stored historical acceptance,
  // not a fresh finding of legal validity.
  throw new Denied("already_accepted");
}

async function refresh(
  current: Current,
  repository: AgreementAcceptanceRepository,
  validateGovernance: GovernanceValidator,
  clock: () => Date,
  validUntil: string,
  session: ClientSession,
): Promise<Effective> {
  const result =
    await repository.resolveAgreement(
      current.scope,
      validateGovernance,
      clock,
      session,
    );

  if (!result.ok) {
    throw new Denied("agreement_unavailable");
  }

  const effective = effectiveSchema.parse(result);

  if (
    effective.publicationSequence !==
      current.effective.publicationSequence ||
    !isDeepStrictEqual(
      effective.agreement,
      current.effective.agreement,
    ) ||
    Date.parse(effective.evaluatedAt) <
      Date.parse(current.effective.evaluatedAt)
  ) {
    throw new Denied("conflict");
  }

  const finalTime = clock().toISOString();

  if (
    Date.parse(finalTime) <
      Date.parse(effective.evaluatedAt) ||
    Date.parse(validUntil) <=
      Date.parse(finalTime)
  ) {
    throw new Denied("authorization_denied");
  }

  return effective;
}

export async function prepareSellerAgreement(
  input: unknown,
  dependencies: CommonDependencies & {
    preparePresentation?: PreparePresentation;
  } = {},
): Promise<Result<{
  applicationId: string;
  updatedAt: string;
  subjectRevision: number;
  agreementRevisionId: string;
  agreementVersion: number;
  publicationSequence: number;
  agreementDigest: string;
  feeTermsDigest: string;
  effectiveFrom: string;
  language: string;
  presentationRecordId: string;
  agreementText: string;
  feeTermsText: string;
}>> {
  const parsed = prepareSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const {
    validateGovernance,
    preparePresentation,
  } = dependencies;

  if (!validateGovernance || !preparePresentation) {
    return {
      ok: false,
      code: "authorization_required",
    };
  }

  try {
    const actor = objectId.safeParse(
      await (
        dependencies.resolveUserId ?? resolveActor
      )(),
    );

    if (!actor.success) {
      throw new Denied("unauthenticated");
    }

    const repository =
      dependencies.repository ??
      createAgreementAcceptanceRepository();

    const clock =
      dependencies.now ?? (() => new Date());

    const requestId = randomUUID();

    await repository.connect();

    return await repository.runTransaction(
      async session => {
        const current = await loadCurrent(
          parsed.data.applicationId,
          actor.data,
          repository,
          validateGovernance,
          clock,
          session,
        );

        await requireUnaccepted(
          current, repository, session,
        );

        const prepared =
          presentationSchema.safeParse(
            await preparePresentation(
              makeContext(
                current, actor.data, requestId,
              ),
              session,
            ),
          );

        if (!prepared.success) {
          throw new Denied("authorization_denied");
        }

        const documents = prepared.data;
        const agreement = current.effective.agreement;

        if (
          hash(documents.agreementText) !==
            agreement.agreementDigest ||
          hash(documents.feeTermsText) !==
            agreement.feeTermsDigest
        ) {
          throw new Denied("content_mismatch");
        }

        await refresh(
          current,
          repository,
          validateGovernance,
          clock,
          documents.validUntil,
          session,
        );

        return {
          ok: true as const,

          applicationId:
            current.application.applicationId,

          updatedAt:
            current.application.updatedAt,

          subjectRevision:
            current.subject.subjectRevision,

          agreementRevisionId:
            agreement.agreementRevisionId,

          agreementVersion:
            agreement.agreementVersion,

          publicationSequence:
            current.effective.publicationSequence,

          agreementDigest:
            agreement.agreementDigest,

          feeTermsDigest:
            agreement.feeTermsDigest,

          effectiveFrom:
            agreement.effectiveFrom,

          language: agreement.language,

          presentationRecordId:
            documents.presentationRecordId,

          // Future UI must render these as escaped
          // plain text, never raw HTML.
          agreementText:
            documents.agreementText,

          feeTermsText:
            documents.feeTermsText,
        };
      },
    );
  } catch (error) {
    return failure(error);
  }
}

export async function acceptSellerAgreement(
  input: unknown,
  dependencies: CommonDependencies & {
    authorizeAcceptance?: AuthorizeAcceptance;
  } = {},
): Promise<Result<{
  acceptanceId: string;
  applicationId: string;
  agreementRevisionId: string;
  agreementVersion: number;
  subjectRevision: number;
  acceptedAt: string;
  effectiveFrom: string;
  updatedAt: string;
}>> {
  const parsed = acceptSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const {
    validateGovernance,
    authorizeAcceptance,
  } = dependencies;

  if (!validateGovernance || !authorizeAcceptance) {
    return {
      ok: false,
      code: "authorization_required",
    };
  }

  const command = parsed.data;

  try {
    const actor = objectId.safeParse(
      await (
        dependencies.resolveUserId ?? resolveActor
      )(),
    );

    if (!actor.success) {
      throw new Denied("unauthenticated");
    }

    const repository =
      dependencies.repository ??
      createAgreementAcceptanceRepository();

    const clock =
      dependencies.now ?? (() => new Date());

    const requestId = randomUUID();

    await repository.connect();

    return await repository.runTransaction(
      async session => {
        const current = await loadCurrent(
          command.applicationId,
          actor.data,
          repository,
          validateGovernance,
          clock,
          session,
        );

        const {
          application,
          subject,
          effective,
          publication,
        } = current;

        const agreement = effective.agreement;

        if (
          command.expectedUpdatedAt !==
            application.updatedAt ||
          command.expectedSubjectRevision !==
            subject.subjectRevision ||
          command.expectedAgreementRevisionId !==
            agreement.agreementRevisionId ||
          command.expectedAgreementVersion !==
            agreement.agreementVersion ||
          command.expectedPublicationSequence !==
            effective.publicationSequence ||
          command.expectedAgreementDigest !==
            agreement.agreementDigest ||
          command.expectedFeeTermsDigest !==
            agreement.feeTermsDigest
        ) {
          throw new Denied("conflict");
        }

        await requireUnaccepted(
          current, repository, session,
        );

        const evidence =
          acceptanceEvidenceSchema.safeParse(
            await authorizeAcceptance(
              Object.freeze({
                ...makeContext(
                  current, actor.data, requestId,
                ),

                command:
                  Object.freeze({ ...command }),
              }),
              session,
            ),
          );

        if (!evidence.success) {
          throw new Denied("authorization_denied");
        }

        const proof = evidence.data;

        if (
          proof.signerUserId !== actor.data ||
          proof.presentationRecordId !==
            command.presentationRecordId ||
          Date.parse(proof.presentedAt) <
            Date.parse(publication.recordedAt) ||
          Date.parse(proof.presentedAt) <
            Date.parse(subject.sourceApplicationUpdatedAt) ||
          Date.parse(proof.presentedAt) >
            Date.parse(effective.evaluatedAt)
        ) {
          throw new Denied("authorization_denied");
        }

        const refreshed = await refresh(
          current,
          repository,
          validateGovernance,
          clock,
          proof.validUntil,
          session,
        );

        const acceptedAt = refreshed.evaluatedAt;

        const record =
          sellerAgreementAcceptanceSchema.parse({
            ...acceptanceScope(current),

            acceptanceId:
              new Types.ObjectId().toHexString(),

            identityRevision:
              application.identityRevision,

            userId: actor.data,
            signerUserId: actor.data,

            agreementVersion:
              agreement.agreementVersion,

            marketId: agreement.marketId,
            sellerType: agreement.sellerType,
            language: agreement.language,

            agreementDigest:
              agreement.agreementDigest,

            feeTermsDigest:
              agreement.feeTermsDigest,

            effectiveFrom:
              agreement.effectiveFrom,

            signerAuthorityRecordId:
              proof.signerAuthorityRecordId,

            presentationRecordId:
              proof.presentationRecordId,

            noticeRecordId:
              proof.noticeRecordId,

            presentedAt: proof.presentedAt,
            acceptedAt,
          });

        const match =
          matchSellerAgreementAcceptance({
            currentAgreement: agreement,
            currentSubject: subjectBinding(current),
            acceptance: record,
            evaluatedAt: acceptedAt,
          });

        if (!match.ok) {
          throw new Denied("authorization_denied");
        }

        const updatedAt = new Date(Math.max(
          Date.parse(acceptedAt),
          Date.parse(application.updatedAt) + 1,
        ));

        if (!Number.isFinite(updatedAt.getTime())) {
          throw new Error("Invalid concurrency token");
        }

        await repository.contendMarket?.(current.scope, session);
        // Shared parent CAS serializes this write
        // against edits, subject changes and other
        // application mutations.
        if (
          !await repository.advanceApplication(
            application, updatedAt, session,
          )
        ) {
          throw new Denied("conflict");
        }

        await repository.appendAcceptance(
          record, session,
        );

        await repository.appendAcceptanceAudit(
          record, requestId, session,
        );

        return {
          ok: true as const,

          acceptanceId:
            record.acceptanceId,

          applicationId:
            record.applicationId,

          agreementRevisionId:
            record.agreementRevisionId,

          agreementVersion:
            record.agreementVersion,

          subjectRevision:
            record.subjectRevision,

          acceptedAt:
            record.acceptedAt,

          effectiveFrom:
            record.effectiveFrom,

          updatedAt:
            updatedAt.toISOString(),
        };
      },
    );
  } catch (error) {
    return failure(error);
  }
}

const storedObjectId = z.instanceof(Types.ObjectId).transform(value => value.toHexString());
const storedDate = z.date().transform(value => value.toISOString());
const storedAgreementAcceptanceSchema = z.object({
  ...sellerAgreementAcceptanceSchema.shape,
  acceptanceId: z.undefined().optional(),
  _id: storedObjectId,
  applicationId: storedObjectId,
  userId: storedObjectId,
  signerUserId: storedObjectId,
  agreementRevisionId: storedObjectId,
  signerAuthorityRecordId: storedObjectId,
  presentationRecordId: storedObjectId,
  noticeRecordId: storedObjectId.nullable(),
  effectiveFrom: storedDate,
  presentedAt: storedDate,
  acceptedAt: storedDate,
}).transform(({ _id, ...fields }) => ({ ...fields, acceptanceId: _id }));

export function parseStoredSellerAgreementAcceptance(row: unknown) {
  const stored = storedAgreementAcceptanceSchema.safeParse(row);
  if (!stored.success) return null;
  const parsed = sellerAgreementAcceptanceSchema.safeParse(stored.data);
  return parsed.success ? parsed.data : null;
}

export function createAgreementAcceptanceRepository():
  AgreementAcceptanceRepository {
  const application =
    createEvidenceSubmissionRepository();

  const publication =
    createAgreementPublicationRepository();

  return {
    connect: application.connect,
    runTransaction: application.runTransaction,

    findAccountStatus:
      application.findAccountStatus,

    findApplication:
      application.findApplication,

    findLatestSubject:
      application.findLatestSubject,

    advanceApplication:
      application.advanceApplication,
    contendMarket: application.contendMarket,

    findLatestPublication:
      publication.findLatestPublication,

    async resolveAgreement(
      scope,
      validateGovernance,
      clock,
      session,
    ) {
      if (!session.inTransaction()) {
        throw new Error("Transaction required");
      }

      return resolveEffectiveSellerAgreement(
        scope,
        {
          validateGovernance,
          now: clock,

          repository: {
            ...publication,

            async connect() {
              // Parent repository is connected.
            },

            async runTransaction<T>(
              work: (
                active: ClientSession,
              ) => Promise<T>,
            ): Promise<T> {
              return work(session);
            },
          },
        },
      );
    },

    async findAcceptance(scope, session) {
      const row = await SellerAgreementAcceptance.findOne(scope).session(session).lean();
      if (row === null) return null;
      const acceptance = parseStoredSellerAgreementAcceptance(row);
      if (!acceptance) throw new Error("Invalid persisted agreement acceptance");
      return acceptance;
    },

    async appendAcceptance(record, session) {
      const {
        acceptanceId,
        ...fields
      } = record;

      await SellerAgreementAcceptance.create([{
        ...fields,
        _id: acceptanceId,

        effectiveFrom:
          new Date(record.effectiveFrom),

        presentedAt:
          new Date(record.presentedAt),

        acceptedAt:
          new Date(record.acceptedAt),
      }], { session });
    },

    async appendAcceptanceAudit(
      record,
      requestId,
      session,
    ) {
      await AuditEvent.create([{
        actorType: "user",
        actorUserId: record.signerUserId,

        action:
          "seller.agreement.accepted",

        targetType:
          "seller_agreement_acceptance",

        targetId: record.acceptanceId,

        scopeType: "seller_application",
        scopeId: record.applicationId,

        outcome: "success",
        requestId,

        changedFields: [
          "agreementRevisionId",
          "agreementVersion",
          "subjectRevision",
          "identityRevision",
          "acceptedAt",
          "updatedAt",
        ],
      }], { session });
    },
  };
}
