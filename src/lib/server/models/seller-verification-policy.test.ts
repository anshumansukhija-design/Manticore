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
