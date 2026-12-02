import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";

import {
  sellerAgreementRevisionSchema,
  sellerAgreementAcceptanceSchema,
  matchSellerAgreementAcceptance,
} from "../auth/seller-agreement-policy";

import {
  SellerAgreementRevision,
  SellerAgreementAcceptance,
} from "./seller-agreement";

const id = (value: string) => value.repeat(24);

const recordedAt = "2026-12-01T00:00:00.000Z";
const presentedAt = "2026-12-02T00:00:00.000Z";
const acceptedAt = "2026-12-02T01:00:00.000Z";
const effectiveFrom = "2026-12-03T00:00:00.000Z";

const binding = {
  agreementRevisionId: id("a"),
  agreementVersion: 1,
  marketId: "test-market",
  sellerType: "business",
  language: "en-IN",
  agreementDigest: "a".repeat(64),
  feeTermsDigest: "b".repeat(64),
  effectiveFrom,
};

const agreement = {
  ...binding,
  agreementContentId: id("b"),
  feeTermsContentId: id("c"),
  authorUserId: id("d"),
  recordedAt,
};

const identity = {
  applicationId: id("e"),
  applicationVersion: 1,
  subjectRevision: 1,
  identityRevision: 1,
  userId: id("f"),
};

const subject = {
  ...identity,
  marketId: binding.marketId,
  sellerType: binding.sellerType,
  sourceApplicationUpdatedAt: recordedAt,
};

const acceptance = {
  ...binding,
  ...identity,
  acceptanceId: id("1"),
  signerUserId: identity.userId,
  signerAuthorityRecordId: id("2"),
  presentationRecordId: id("3"),
  noticeRecordId: null,
  presentedAt,
  acceptedAt,
};

const input = {
  currentAgreement: agreement,
  currentSubject: subject,
  acceptance,
  evaluatedAt: effectiveFrom,
};

function revisionFixture() {
  const { agreementRevisionId, ...fields } =
    agreement;

  return {
    _id: agreementRevisionId,
    ...fields,
  };
}

function acceptanceFixture() {
  const { acceptanceId, ...fields } =
    acceptance;

  return {
    _id: acceptanceId,
    ...fields,
  };
}

test("agreement revision binds seller terms and fee terms", async () => {
  assert.ok(
    sellerAgreementRevisionSchema.safeParse(agreement).success,
  );

  const doc =
    new SellerAgreementRevision(revisionFixture());

  await doc.validate();

  assert.equal(doc.agreementVersion, 1);
  assert.equal(doc.agreementDigest, binding.agreementDigest);
  assert.equal(doc.feeTermsDigest, binding.feeTermsDigest);
  assert.equal(doc.effectiveFrom.toISOString(), effectiveFrom);
});

test("agreement revisions reject invalid scope, content and timing", async () => {
  for (const changes of [
    { agreementVersion: 0 },
    { agreementVersion: 1.5 },
    { marketId: "../foreign" },
    { sellerType: "unknown" },
    { language: "invalid language" },
    { agreementDigest: "invalid" },
    { feeTermsDigest: "a".repeat(63) },
    { agreementContentId: null },
    { authorUserId: null },
    { effectiveFrom: "2026-11-01T00:00:00.000Z" },
  ]) {
    await assert.rejects(
      new SellerAgreementRevision({
        ...revisionFixture(),
        ...changes,
      }).validate(),
      mongoose.Error.ValidationError,
    );
  }
});

test("acceptance preserves exact signer and presentation evidence", async () => {
  assert.ok(
    sellerAgreementAcceptanceSchema
      .safeParse(acceptance).success,
  );

  const doc =
    new SellerAgreementAcceptance(
      acceptanceFixture(),
    );

  await doc.validate();

  assert.equal(
    doc.signerUserId.toString(),
    identity.userId,
  );

  assert.equal(doc.subjectRevision, 1);
  assert.equal(doc.acceptedAt.toISOString(), acceptedAt);
  assert.equal(doc.noticeRecordId, null);
});

test("acceptance rejects missing provenance and invalid chronology", async () => {
  for (const changes of [
    { signerUserId: null },
    { signerAuthorityRecordId: null },
    { presentationRecordId: null },
    { agreementRevisionId: null },
    { subjectRevision: 0 },
    { identityRevision: -1 },
    { applicationVersion: 1.2 },
    { acceptedAt: recordedAt },
  ]) {
    await assert.rejects(
      new SellerAgreementAcceptance({
        ...acceptanceFixture(),
        ...changes,
      }).validate(),
      mongoose.Error.ValidationError,
    );
  }
});

test("agreement records reject raw documents and injected authority", () => {
  for (const changes of [
    { active: true },
    { approved: true },
    { signerVerified: true },
    { agreementText: "Synthetic content" },
    { rawSignature: "Synthetic signature" },
    { commissionRate: 10 },
  ]) {
    assert.throws(
      () => new SellerAgreementRevision({
        ...revisionFixture(),
        ...changes,
      }),
    );

    assert.throws(
      () => new SellerAgreementAcceptance({
        ...acceptanceFixture(),
        ...changes,
      }),
    );
  }
});

test("exact structural acceptance returns bounded references only", () => {
  assert.deepEqual(
    matchSellerAgreementAcceptance(input),
    {
      ok: true,
      agreementRevisionId: binding.agreementRevisionId,
      agreementVersion: 1,
      acceptanceId: acceptance.acceptanceId,
      effectiveFrom,
    },
  );
});

test("missing acceptance and future effective date fail closed", () => {
  assert.deepEqual(
    matchSellerAgreementAcceptance({
      ...input,
      acceptance: null,
    }),
    { ok: false, code: "missing" },
  );

  assert.deepEqual(
    matchSellerAgreementAcceptance({
      ...input,
      evaluatedAt: acceptedAt,
    }),
    { ok: false, code: "not_effective" },
  );
});

test("new agreement version and changed terms require exact new acceptance", () => {
  for (const changes of [
    { agreementRevisionId: id("4") },
    { agreementVersion: 2 },
    { agreementDigest: "c".repeat(64) },
    { feeTermsDigest: "d".repeat(64) },
    { language: "hi-IN" },
    { effectiveFrom: acceptedAt },
  ]) {
    assert.deepEqual(
      matchSellerAgreementAcceptance({
        ...input,
        currentAgreement: {
          ...agreement,
          ...changes,
        },
      }),
      {
        ok: false,
        code: "acceptance_mismatch",
      },
    );
  }
});

test("foreign application and stale subject identity cannot reuse acceptance", () => {
  for (const changes of [
    { applicationId: id("4") },
    { applicationVersion: 2 },
    { subjectRevision: 2 },
    { identityRevision: 2 },
    { userId: id("4") },
  ]) {
    assert.deepEqual(
      matchSellerAgreementAcceptance({
        ...input,
        currentSubject: {
          ...subject,
          ...changes,
        },
      }),
      {
        ok: false,
        code: "acceptance_mismatch",
      },
    );
  }
});

test("market and seller type are never interchangeable", () => {
  for (const changes of [
    { marketId: "another-market" },
    { sellerType: "individual" },
  ]) {
    assert.deepEqual(
      matchSellerAgreementAcceptance({
        ...input,
        currentSubject: {
          ...subject,
          ...changes,
        },
      }),
      { ok: false, code: "scope_mismatch" },
    );
  }
});

test("future and pre-presentation acceptance cannot establish a match", () => {
  for (const changes of [
    {
      acceptedAt: "2027-01-01T00:00:00.000Z",
    },
    {
      presentedAt: "2026-11-30T00:00:00.000Z",
    },
    {
      acceptedAt: recordedAt,
    },
  ]) {
    assert.deepEqual(
      matchSellerAgreementAcceptance({
        ...input,
        acceptance: {
          ...acceptance,
          ...changes,
        },
      }),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(
    matchSellerAgreementAcceptance({
      ...input,
      approved: true,
    }),
    { ok: false, code: "invalid" },
  );
});

test("agreement version, acceptance scope and presentation indexes are unique", () => {
  assert.ok(
    SellerAgreementRevision.schema.indexes().some(
      ([keys, options]) =>
        keys.marketId === 1 &&
        keys.sellerType === 1 &&
        keys.agreementVersion === 1 &&
        options.unique === true,
    ),
  );

  assert.ok(
    SellerAgreementAcceptance.schema.indexes().some(
      ([keys, options]) =>
        keys.applicationId === 1 &&
        keys.applicationVersion === 1 &&
        keys.subjectRevision === 1 &&
        keys.agreementRevisionId === 1 &&
        options.unique === true,
    ),
  );

  assert.ok(
    SellerAgreementAcceptance.schema.indexes().some(
      ([keys, options]) =>
        keys.presentationRecordId === 1 &&
        options.unique === true,
    ),
  );
});

test("ordinary agreement history mutation and deletion are blocked", async () => {
  await assert.rejects(
    SellerAgreementRevision.updateOne(
      { _id: binding.agreementRevisionId },
      { $set: { agreementVersion: 99 } },
    ).exec(),
    /append-only/,
  );

  await assert.rejects(
    SellerAgreementAcceptance.deleteOne({
      _id: acceptance.acceptanceId,
    }).exec(),
    /append-only/,
  );

  const revision =
    new SellerAgreementRevision(revisionFixture());

  revision.isNew = false;

  await assert.rejects(
    revision.save(),
    /append-only/,
  );

  const accepted =
    new SellerAgreementAcceptance(
      acceptanceFixture(),
    );

  accepted.isNew = false;

  await assert.rejects(
    accepted.save(),
    /append-only/,
  );
});
