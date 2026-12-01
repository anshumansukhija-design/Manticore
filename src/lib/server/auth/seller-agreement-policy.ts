import "server-only";
import { z } from "zod";

import {
  sellerVerificationPolicySchema,
} from "./seller-verification-policy";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);

const revision = z.number()
  .int().positive().max(Number.MAX_SAFE_INTEGER);

const digest = z.string().regex(/^[a-f0-9]{64}$/);

const timestamp = z.string().refine(value => {
  try {
    return new Date(value).toISOString() === value;
  } catch {
    return false;
  }
});

const scope = {
  marketId: sellerVerificationPolicySchema.shape.marketId,
  sellerType: sellerVerificationPolicySchema.shape.sellerType,
};

// Technical language identifier only. Supported language
// and translation equivalence require separate governance.
const language = z.string()
  .min(2)
  .max(35)
  .regex(/^[a-z]{2,8}(?:-[a-zA-Z0-9]{1,8})*$/);

const agreementBinding = {
  agreementRevisionId: objectId,
  agreementVersion: revision,
  ...scope,
  language,
  agreementDigest: digest,
  feeTermsDigest: digest,
  effectiveFrom: timestamp,
};

export const sellerAgreementRevisionSchema =
  z.object({
    ...agreementBinding,
    agreementContentId: objectId,
    feeTermsContentId: objectId,
    authorUserId: objectId,
    recordedAt: timestamp,
  }).strict().refine(record =>
    Date.parse(record.effectiveFrom) >=
      Date.parse(record.recordedAt),
  );

const subjectBinding = {
  applicationId: objectId,
  applicationVersion: revision,
  subjectRevision: revision,
  identityRevision: revision,
  userId: objectId,
};

export const sellerAgreementAcceptanceSchema =
  z.object({
    acceptanceId: objectId,
    ...agreementBinding,
    ...subjectBinding,
    signerUserId: objectId,
    signerAuthorityRecordId: objectId,
    presentationRecordId: objectId,
    noticeRecordId: objectId.nullable(),
    presentedAt: timestamp,
    acceptedAt: timestamp,
  }).strict().refine(record =>
    Date.parse(record.acceptedAt) >=
      Date.parse(record.presentedAt),
  );

const matchSchema = z.object({
  currentAgreement: sellerAgreementRevisionSchema,
  currentSubject: z.object({
    ...subjectBinding,
    ...scope,
    sourceApplicationUpdatedAt: timestamp,
  }).strict(),
  acceptance: sellerAgreementAcceptanceSchema.nullable(),
  evaluatedAt: timestamp,
}).strict();

export type SellerAgreementMatch =
  | {
      ok: true;
      agreementRevisionId: string;
      agreementVersion: number;
      acceptanceId: string;
      effectiveFrom: string;
    }
  | {
      ok: false;
      code:
        | "invalid"
        | "scope_mismatch"
        | "not_effective"
        | "missing"
        | "acceptance_mismatch";
    };

/**
 * Structural exact-version matching only.
 *
 * The current agreement and subject must be selected
 * by trusted repositories. This function does not
 * establish effective publication, legal validity,
 * authorized representation, presentation or notice.
 *
 * Actual content integrity and signer authority must
 * be validated by trusted services before use.
 */
export function matchSellerAgreementAcceptance(
  input: unknown,
): SellerAgreementMatch {
  const parsed = matchSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, code: "invalid" };
  }

  const {
    currentAgreement: agreement,
    currentSubject: subject,
    acceptance,
    evaluatedAt,
  } = parsed.data;

  const now = Date.parse(evaluatedAt);

  if (
    Date.parse(agreement.recordedAt) > now ||
    Date.parse(subject.sourceApplicationUpdatedAt) > now
  ) {
    return { ok: false, code: "invalid" };
  }

  if (
    agreement.marketId !== subject.marketId ||
    agreement.sellerType !== subject.sellerType
  ) {
    return { ok: false, code: "scope_mismatch" };
  }

  if (Date.parse(agreement.effectiveFrom) > now) {
    return { ok: false, code: "not_effective" };
  }

  if (!acceptance) {
    return { ok: false, code: "missing" };
  }

  if (
    acceptance.agreementRevisionId !== agreement.agreementRevisionId ||
    acceptance.agreementVersion !== agreement.agreementVersion ||
    acceptance.marketId !== agreement.marketId ||
    acceptance.sellerType !== agreement.sellerType ||
    acceptance.language !== agreement.language ||
    acceptance.agreementDigest !== agreement.agreementDigest ||
    acceptance.feeTermsDigest !== agreement.feeTermsDigest ||
    acceptance.effectiveFrom !== agreement.effectiveFrom ||

    acceptance.applicationId !== subject.applicationId ||
    acceptance.applicationVersion !== subject.applicationVersion ||
    acceptance.subjectRevision !== subject.subjectRevision ||
    acceptance.identityRevision !== subject.identityRevision ||
    acceptance.userId !== subject.userId
  ) {
    return { ok: false, code: "acceptance_mismatch" };
  }

  if (
    Date.parse(acceptance.presentedAt) <
      Math.max(
        Date.parse(agreement.recordedAt),
        Date.parse(subject.sourceApplicationUpdatedAt),
      ) ||
    Date.parse(acceptance.acceptedAt) > now
  ) {
    return { ok: false, code: "invalid" };
  }

  return {
    ok: true,
    agreementRevisionId: agreement.agreementRevisionId,
    agreementVersion: agreement.agreementVersion,
    acceptanceId: acceptance.acceptanceId,
    effectiveFrom: agreement.effectiveFrom,
  };
}
