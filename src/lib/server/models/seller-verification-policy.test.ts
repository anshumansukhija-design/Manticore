import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose, { Types } from "mongoose";

import {
  SellerVerificationPolicyIdentity,
  SellerVerificationPolicyRevision,
} from "./seller-verification-policy";

import {
  sellerVerificationPolicySchema,
} from "../auth/seller-verification-policy";

const actor = new Types.ObjectId();
const policyId = new Types.ObjectId();

function fixture() {
  return {
    policyId,
    policyRevision: 1,
    marketId: "test-market",
    sellerType: "business",
    createdBy: actor,
    changeReason: "Synthetic test policy revision",
    requirements: [{
      requirementId: "test-evidence",
      requiresExpiry: true,
      maxAgeDays: 30,
    }],
  };
}

function validationError(error: unknown) {
  return error instanceof mongoose.Error.ValidationError;
}

test("policy identity records bind market and seller type", async () => {
  const identity =
    new SellerVerificationPolicyIdentity({
      marketId: "test-market",
      sellerType: "business",
      createdBy: actor,
    });

  await identity.validate();

  assert.equal(identity.marketId, "test-market");
  assert.equal(identity.sellerType, "business");
  assert.equal(
    identity.createdBy.toString(),
    actor.toHexString(),
  );
});

test("policy identities reject invalid scopes and missing authors", async () => {
  const valid = {
    marketId: "test-market",
    sellerType: "business",
    createdBy: actor,
  };

  for (const changes of [
    { marketId: "../private" },
    { sellerType: "unknown" },
    { createdBy: null },
  ]) {
    await assert.rejects(
      new SellerVerificationPolicyIdentity({
        ...valid,
        ...changes,
      }).validate(),
      validationError,
    );
  }
});

test("valid policy revisions match the evaluator contract", async () => {
  const doc =
    new SellerVerificationPolicyRevision(fixture());

  await doc.validate();

  assert.equal(
    sellerVerificationPolicySchema.safeParse({
      policyId: doc.policyId.toString(),
      policyRevision: doc.policyRevision,
      marketId: doc.marketId,
      sellerType: doc.sellerType,
      requirements: [{
        requirementId: "test-evidence",
        requiresExpiry: true,
        maxAgeDays: 30,
      }],
    }).success,
    true,
  );
});

test("revision validation rejects malformed and duplicate requirements", async () => {
  const valid = fixture();

  for (const requirements of [
    [],
    [
      valid.requirements[0],
      valid.requirements[0],
    ],
    [{
      ...valid.requirements[0],
      requirementId: "Invalid Code",
    }],
    [{
      ...valid.requirements[0],
      maxAgeDays: 0,
    }],
    [{
      ...valid.requirements[0],
      maxAgeDays: 2.5,
    }],
    Array.from(
      { length: 101 },
      (_, index) => ({
        requirementId: "requirement-" + index,
        requiresExpiry: false,
        maxAgeDays: null,
      }),
    ),
  ]) {
    await assert.rejects(
      new SellerVerificationPolicyRevision({
        ...valid,
        requirements,
      }).validate(),
      validationError,
    );
  }
});

test("policy revisions require valid author, scope and rationale", async () => {
  const valid = fixture();

  for (const changes of [
    { policyRevision: 0 },
    { policyRevision: 1.5 },
    { policyRevision: Number.MAX_SAFE_INTEGER + 1 },
    { marketId: "" },
    { sellerType: "unknown" },
    { policyId: null },
    { createdBy: null },
    { changeReason: "short" },
    { changeReason: "Invalid\nreason" },
  ]) {
    await assert.rejects(
      new SellerVerificationPolicyRevision({
        ...valid,
        ...changes,
      }).validate(),
      validationError,
    );
  }
});

test("candidate revisions cannot carry publication or secret fields", () => {
  for (const fields of [
    { published: true },
    { effectiveAt: new Date() },
    { approvedBy: actor },
    { documentData: "private document" },
    { providerSecret: "private credential" },
  ]) {
    assert.throws(
      () => new SellerVerificationPolicyRevision({
        ...fixture(),
        ...fields,
      }),
    );
  }
});

test("policy identities and revisions declare unique indexes", () => {
  assert.ok(
    SellerVerificationPolicyIdentity.schema.indexes()
      .some(([keys, options]) =>
        keys.marketId === 1 &&
        keys.sellerType === 1 &&
        options.unique === true,
      ),
  );

  assert.ok(
    SellerVerificationPolicyRevision.schema.indexes()
      .some(([keys, options]) =>
        keys.policyId === 1 &&
        keys.policyRevision === 1 &&
        options.unique === true,
      ),
  );
});

test("policy records declare immutable business fields", () => {
  for (const path of [
    "marketId",
    "sellerType",
    "createdBy",
  ]) {
    assert.equal(
      SellerVerificationPolicyIdentity.schema
        .path(path).options.immutable,
      true,
    );
  }

  for (const path of [
    "policyId",
    "policyRevision",
    "marketId",
    "sellerType",
    "requirements",
    "createdBy",
    "changeReason",
  ]) {
    assert.equal(
      SellerVerificationPolicyRevision.schema
        .path(path).options.immutable,
      true,
    );
  }
});

test("normal model updates and deletions are blocked", async () => {
  for (const Model of [
    SellerVerificationPolicyIdentity,
    SellerVerificationPolicyRevision,
  ]) {
    await assert.rejects(
      Model.updateOne(
        {},
        { $set: { marketId: "other-market" } },
      ).exec(),
      /append-only/,
    );

    await assert.rejects(
      Model.deleteMany({}).exec(),
      /append-only/,
    );
  }
});


import {
  SellerVerificationPolicyPublication,
} from "./seller-verification-policy";

function publicationModelFixture() {
  return {
    policyId,
    policyRevision: 1,
    revisionId: new Types.ObjectId(),
    publicationSequence: 1,
    marketId: "test-market",
    sellerType: "business",
    action: "publish",
    actorUserId: actor,
    approvalRecordId: new Types.ObjectId(),
    recordedAt: new Date("2026-12-01T00:00:00.000Z"),
  };
}

test("publication model validates attributed revision references", async () => {
  const valid = publicationModelFixture();

  await new SellerVerificationPolicyPublication(
    valid,
  ).validate();

  await new SellerVerificationPolicyPublication({
    ...valid,
    action: "withdraw",
    publicationSequence: 2,
    approvalRecordId: null,
  }).validate();
});

test("publication model rejects inconsistent metadata", async () => {
  const valid = publicationModelFixture();

  for (const changes of [
    { approvalRecordId: null },
    { action: "withdraw" },
    { actorUserId: null },
    { revisionId: null },
    { publicationSequence: 0 },
    { policyRevision: 1.5 },
    { marketId: "../invalid" },
    { recordedAt: null },
  ]) {
    await assert.rejects(
      new SellerVerificationPolicyPublication({
        ...valid,
        ...changes,
      }).validate(),
      validationError,
    );
  }
});

test("publication records reject unknown approval fields", () => {
  assert.throws(
    () => new SellerVerificationPolicyPublication({
      ...publicationModelFixture(),
      approved: true,
    }),
  );
});

test("publication sequences have a unique index and immutable fields", () => {
  assert.ok(
    SellerVerificationPolicyPublication.schema.indexes()
      .some(([keys, options]) =>
        keys.policyId === 1 &&
        keys.publicationSequence === 1 &&
        options.unique === true,
      ),
  );

  for (const field of [
    "policyId",
    "policyRevision",
    "revisionId",
    "publicationSequence",
    "marketId",
    "sellerType",
    "action",
    "actorUserId",
    "approvalRecordId",
    "recordedAt",
  ]) {
    assert.equal(
      SellerVerificationPolicyPublication.schema
        .path(field).options.immutable,
      true,
    );
  }
});

test("normal publication mutation and deletion are blocked", async () => {
  await assert.rejects(
    SellerVerificationPolicyPublication.updateOne(
      {},
      { $set: { action: "withdraw" } },
    ).exec(),
    /append-only/,
  );

  await assert.rejects(
    SellerVerificationPolicyPublication.deleteMany({})
      .exec(),
    /append-only/,
  );
});


import {
  SellerVerificationPolicyApproval,
  SellerVerificationPolicyApprovalRevocation,
} from "./seller-verification-policy";

function approvalModelFixture() {
  return {
    policyId,
    policyRevision: 1,
    revisionId: new Types.ObjectId(),
    marketId: "test-market",
    sellerType: "business",
    approvedBy: actor,
    governanceDecisionId: new Types.ObjectId(),
    approvedAt: new Date("2026-11-30T00:00:00.000Z"),
    expiresAt: new Date("2027-01-01T00:00:00.000Z"),
  };
}

test("approval model validates bounded attributable evidence", async () => {
  await new SellerVerificationPolicyApproval(
    approvalModelFixture(),
  ).validate();
});

test("approval model rejects missing identifiers and invalid validity periods", async () => {
  const valid = approvalModelFixture();

  for (const changes of [
    { approvedBy: null },
    { governanceDecisionId: null },
    { revisionId: null },
    { policyRevision: 0 },
    { marketId: "../invalid" },
    { approvedAt: null },
    { expiresAt: null },
    { expiresAt: valid.approvedAt },
  ]) {
    await assert.rejects(
      new SellerVerificationPolicyApproval({
        ...valid,
        ...changes,
      }).validate(),
      validationError,
    );
  }
});

function revocationModelFixture() {
  return {
    approvalRecordId: new Types.ObjectId(),
    revokedBy: actor,
    recordedAt: new Date("2026-12-01T00:00:00.000Z"),
    reasonCode: "approvalWithdrawn",
  };
}

test("approval revocation model accepts only attributable controlled records", async () => {
  const valid = revocationModelFixture();

  await new SellerVerificationPolicyApprovalRevocation(
    valid,
  ).validate();

  for (const changes of [
    { approvalRecordId: null },
    { revokedBy: null },
    { recordedAt: null },
    { reasonCode: "unknown" },
  ]) {
    await assert.rejects(
      new SellerVerificationPolicyApprovalRevocation({
        ...valid,
        ...changes,
      }).validate(),
      validationError,
    );
  }
});

test("approval evidence cannot contain injected legal or privilege fields", () => {
  for (const changes of [
    { legallyApproved: true },
    { role: "admin" },
    { rawDocument: "private evidence" },
  ]) {
    assert.throws(
      () => new SellerVerificationPolicyApproval({
        ...approvalModelFixture(),
        ...changes,
      }),
    );
  }
});

test("revocation records have unique approval scope", () => {
  assert.ok(
    SellerVerificationPolicyApprovalRevocation.schema
      .indexes()
      .some(([keys, options]) =>
        keys.approvalRecordId === 1 &&
        options.unique === true,
      ),
  );
});

test("approval and revocation records block ordinary mutation and deletion", async () => {
  for (const Model of [
    SellerVerificationPolicyApproval,
    SellerVerificationPolicyApprovalRevocation,
  ]) {
    await assert.rejects(
      Model.updateOne(
        {},
        { $set: { recordedAt: new Date() } },
      ).exec(),
      /append-only/,
    );

    await assert.rejects(
      Model.deleteMany({}).exec(),
      /append-only/,
    );
  }
});
