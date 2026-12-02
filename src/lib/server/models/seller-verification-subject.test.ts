import assert from "node:assert/strict";
import { test } from "node:test";

import mongoose, {
  Types,
} from "mongoose";

import {
  SellerVerificationSubjectRevision,
  projectSellerVerificationSubject,
  sellerVerificationSubjectRecordSchema,
} from "./seller-verification-subject";

import {
  evaluateSellerVerificationRequirements,
} from "../auth/seller-verification-policy";

const applicant = new Types.ObjectId();
const application = new Types.ObjectId();
const actor = new Types.ObjectId();

function fixture() {
  return {
    applicationId: application,
    applicationVersion: 1,
    subjectRevision: 1,
    userId: applicant,
    marketId: "test-market",
    sellerType: "business",
    createdBy: actor,
    sourceIdentityRevision: 1,

    sourceApplicationUpdatedAt:
      new Date("2026-12-01T00:00:00.000Z"),
  };
}

function recordFixture() {
  const valid = fixture();

  return {
    ...valid,
    applicationId:
      valid.applicationId.toHexString(),

    userId: valid.userId.toHexString(),

    createdBy: valid.createdBy.toHexString(),

    sourceApplicationUpdatedAt:
      valid.sourceApplicationUpdatedAt.toISOString(),
  };
}

function validationError(error: unknown) {
  return error instanceof
    mongoose.Error.ValidationError;
}

test("verification subjects retain exact application and actor provenance", async () => {
  const valid = fixture();

  const doc =
    new SellerVerificationSubjectRevision(valid);

  await doc.validate();

  assert.equal(
    doc.applicationId.toString(),
    application.toHexString(),
  );

  assert.equal(
    doc.userId.toString(),
    applicant.toHexString(),
  );

  assert.equal(
    doc.createdBy.toString(),
    actor.toHexString(),
  );

  assert.equal(doc.applicationVersion, 1);
  assert.equal(doc.subjectRevision, 1);
  assert.equal(doc.marketId, valid.marketId);
  assert.equal(doc.sellerType, valid.sellerType);

  assert.equal(
    doc.sourceApplicationUpdatedAt.toISOString(),
    valid.sourceApplicationUpdatedAt.toISOString(),
  );
});

test("subject revisions require positive safe integer versions", async () => {
  for (const changes of [
    { applicationVersion: 0 },
    { applicationVersion: 1.5 },
    { subjectRevision: -1 },
    { subjectRevision: 2.5 },
    {
      subjectRevision:
        Number.MAX_SAFE_INTEGER + 1,
    },
  ]) {
    await assert.rejects(
      new SellerVerificationSubjectRevision({
        ...fixture(),
        ...changes,
      }).validate(),
      validationError,
    );
  }
});

test("subjects require attributable application and ownership references", async () => {
  for (const changes of [
    { applicationId: null },
    { applicationId: "invalid" },
    { userId: null },
    { createdBy: null },
    { sourceApplicationUpdatedAt: null },
    { sourceApplicationUpdatedAt: "invalid" },
  ]) {
    await assert.rejects(
      new SellerVerificationSubjectRevision({
        ...fixture(),
        ...changes,
      }).validate(),
      validationError,
    );
  }
});

test("subject records reject malformed market and entity scope", async () => {
  for (const changes of [
    { marketId: "" },
    { marketId: "../foreign" },
    { marketId: "INVALID MARKET" },
    { marketId: "a".repeat(81) },
    { sellerType: "unknown" },
    { sellerType: null },
  ]) {
    await assert.rejects(
      new SellerVerificationSubjectRevision({
        ...fixture(),
        ...changes,
      }).validate(),
      validationError,
    );
  }
});

test("subjects cannot store raw documents or injected approval fields", () => {
  for (const changes of [
    { approved: true },
    { verified: true },
    { role: "admin" },
    { sellerProfileId: new Types.ObjectId() },
    { bankAccount: "synthetic-sensitive-value" },
    { identityNumber: "synthetic-sensitive-value" },
    { rawDocument: "synthetic-sensitive-value" },
    { providerSecret: "synthetic-sensitive-value" },
  ]) {
    assert.throws(
      () => new SellerVerificationSubjectRevision({
        ...fixture(),
        ...changes,
      }),
    );
  }
});

test("subject records declare a unique application revision index", () => {
  assert.ok(
    SellerVerificationSubjectRevision.schema
      .indexes()
      .some(([keys, options]) =>
        keys.applicationId === 1 &&
        keys.subjectRevision === 1 &&
        options.unique === true,
      ),
  );
});

test("subject ownership and revision metadata are immutable", () => {
  for (const field of [
    "applicationId",
    "applicationVersion",
    "subjectRevision",
    "userId",
    "marketId",
    "sellerType",
    "sourceApplicationUpdatedAt",
    "sourceIdentityRevision",
    "createdBy",
  ]) {
    assert.equal(
      SellerVerificationSubjectRevision.schema
        .path(field).options.immutable,
      true,
      field,
    );
  }
});

test("ordinary subject modification and deletion are blocked", async () => {
  const Model =
    SellerVerificationSubjectRevision;

  await assert.rejects(
    Model.updateOne(
      {},
      { $set: { subjectRevision: 2 } },
    ).exec(),
    /append-only/,
  );

  await assert.rejects(
    Model.findOneAndUpdate(
      {},
      { $set: { sellerType: "individual" } },
    ).exec(),
    /append-only/,
  );

  await assert.rejects(
    Model.replaceOne(
      {},
      fixture(),
    ).exec(),
    /append-only/,
  );

  await assert.rejects(
    Model.deleteMany({}).exec(),
    /append-only/,
  );

  await assert.rejects(
    Model.deleteOne({}).exec(),
    /append-only/,
  );

  const existing = new Model(fixture());

  existing.isNew = false;

  await assert.rejects(
    existing.save(),
    /append-only/,
  );

  await assert.rejects(
    existing.deleteOne(),
    /append-only/,
  );
});

test("subject projection excludes owner and private provenance metadata", () => {
  const valid = recordFixture();

  assert.deepEqual(
    projectSellerVerificationSubject(valid),
    {
      applicationId: valid.applicationId,
      applicationVersion: 1,
      subjectRevision: 1,
      marketId: "test-market",
      sellerType: "business",
    },
  );
});

test("strict subject projection denies malformed or injected authority", () => {
  for (const changes of [
    { approved: true },
    { userId: null },
    { subjectRevision: "1" },
    { sourceApplicationUpdatedAt: "2026-12-01" },
    { applicationId: "invalid" },
    { sellerType: "unknown" },
  ]) {
    assert.equal(
      projectSellerVerificationSubject({
        ...recordFixture(),
        ...changes,
      }),
      null,
    );
  }
});

test("subject record timestamps must be canonical UTC", () => {
  const valid = recordFixture();

  assert.equal(
    sellerVerificationSubjectRecordSchema
      .safeParse(valid).success,
    true,
  );

  for (const value of [
    "2026-12-01T00:00:00Z",
    "2026-12-01T05:30:00+05:30",
    "invalid",
  ]) {
    assert.equal(
      sellerVerificationSubjectRecordSchema
        .safeParse({
          ...valid,
          sourceApplicationUpdatedAt: value,
        }).success,
      false,
    );
  }
});

test("subject projection integrates with the verification evaluator", () => {
  const subject =
    projectSellerVerificationSubject(
      recordFixture(),
    );

  assert.ok(subject);

  const policy = {
    policyId:
      new Types.ObjectId().toHexString(),

    policyRevision: 1,
    marketId: subject.marketId,
    sellerType: subject.sellerType,

    requirements: [{
      requirementId: "test-evidence",
      requiresExpiry: true,
      maxAgeDays: 30,
    }],
  };

  assert.deepEqual(
    evaluateSellerVerificationRequirements({
      subject,
      policy,
      evidence: [],
      evaluatedAt:
        "2026-12-01T00:00:00.000Z",
    }),
    {
      ok: true,
      evidenceRequirementsMet: false,
      requirements: [{
        requirementId: "test-evidence",
        status: "missing",
      }],
    },
  );
});

test("new subject revisions cannot reuse stale verification evidence", () => {
  const subject =
    projectSellerVerificationSubject({
      ...recordFixture(),
      subjectRevision: 2,
    });

  assert.ok(subject);

  const policyId =
    new Types.ObjectId().toHexString();

  const policy = {
    policyId,
    policyRevision: 1,
    marketId: subject.marketId,
    sellerType: subject.sellerType,

    requirements: [{
      requirementId: "test-evidence",
      requiresExpiry: false,
      maxAgeDays: null,
    }],
  };

  const oldEvidence = {
    evidenceId:
      new Types.ObjectId().toHexString(),

    applicationId: subject.applicationId,
    applicationVersion: subject.applicationVersion,
    subjectRevision: 1,

    policyId,
    policyRevision: 1,

    requirementId: "test-evidence",
    status: "accepted",

    reviewedAt:
      "2026-11-30T00:00:00.000Z",

    expiresAt: null,

    reviewRecordId:
      new Types.ObjectId().toHexString(),
  };

  assert.deepEqual(
    evaluateSellerVerificationRequirements({
      subject,
      policy,
      evidence: [oldEvidence],

      evaluatedAt:
        "2026-12-01T00:00:00.000Z",
    }),
    {
      ok: false,
      code: "evidence_mismatch",
    },
  );
});
