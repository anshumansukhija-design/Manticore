import assert from "node:assert/strict";
import { test } from "node:test";
import {
  evaluateSellerVerificationRequirements,
} from "./seller-verification-policy";

function fixture() {
  return {
    policy: {
      policyId: "a".repeat(24),
      policyRevision: 2,
      marketId: "test-market",
      sellerType: "business",
      requirements: [{
        requirementId: "test-requirement",
        requiresExpiry: true,
        maxAgeDays: 30,
      }],
    },
    subject: {
      applicationId: "b".repeat(24),
      applicationVersion: 1,
      subjectRevision: 3,
      marketId: "test-market",
      sellerType: "business",
    },
    evidence: [{
      evidenceId: "c".repeat(24),
      applicationId: "b".repeat(24),
      applicationVersion: 1,
      subjectRevision: 3,
      policyId: "a".repeat(24),
      policyRevision: 2,
      requirementId: "test-requirement",
      status: "accepted",
      reviewedAt: "2026-11-25T00:00:00.000Z",
      expiresAt: "2027-01-01T00:00:00.000Z",
      reviewRecordId: "d".repeat(24),
    }],
    evaluatedAt: "2026-12-01T00:00:00.000Z",
  };
}

test("complete matching accepted evidence satisfies requirements only", () => {
  assert.deepEqual(
    evaluateSellerVerificationRequirements(fixture()),
    {
      ok: true,
      evidenceRequirementsMet: true,
      requirements: [{
        requirementId: "test-requirement",
        status: "accepted",
      }],
    },
  );
});

test("missing evidence and every nonaccepted state prevent readiness", () => {
  const valid = fixture();

  const missing = evaluateSellerVerificationRequirements({
    ...valid,
    evidence: [],
  });

  assert.deepEqual(missing, {
    ok: true,
    evidenceRequirementsMet: false,
    requirements: [{
      requirementId: "test-requirement",
      status: "missing",
    }],
  });

  for (const status of [
    "pending",
    "rejected",
    "revoked",
  ]) {
    const result = evaluateSellerVerificationRequirements({
      ...valid,
      evidence: [{
        ...valid.evidence[0],
        status,
        ...(status === "pending"
          ? { reviewedAt: null, reviewRecordId: null }
          : {}),
      }],
    });

    assert.ok(result.ok);
    assert.equal(result.evidenceRequirementsMet, false);
    assert.equal(result.requirements[0].status, status);
  }
});

test("expiry and reverification boundaries fail closed", () => {
  const valid = fixture();

  for (const [changes, expected] of [
    [
      { expiresAt: valid.evaluatedAt },
      "expired",
    ],
    [
      { expiresAt: null },
      "stale",
    ],
    [
      { reviewedAt: "2026-11-01T00:00:00.000Z" },
      "stale",
    ],
  ] as const) {
    const result = evaluateSellerVerificationRequirements({
      ...valid,
      evidence: [{ ...valid.evidence[0], ...changes }],
    });

    assert.ok(result.ok);
    assert.equal(result.evidenceRequirementsMet, false);
    assert.equal(result.requirements[0].status, expected);
  }
});

test("foreign application, policy and subject revisions are rejected", () => {
  const valid = fixture();

  for (const changes of [
    { applicationId: "e".repeat(24) },
    { applicationVersion: 2 },
    { subjectRevision: 2 },
    { policyId: "e".repeat(24) },
    { policyRevision: 1 },
    { requirementId: "unknown-requirement" },
  ]) {
    assert.deepEqual(
      evaluateSellerVerificationRequirements({
        ...valid,
        evidence: [{
          ...valid.evidence[0],
          ...changes,
        }],
      }),
      { ok: false, code: "evidence_mismatch" },
    );
  }
});

test("policy cannot be applied to another market or seller type", () => {
  const valid = fixture();

  for (const changes of [
    { marketId: "other-market" },
    { sellerType: "individual" },
  ]) {
    assert.deepEqual(
      evaluateSellerVerificationRequirements({
        ...valid,
        subject: { ...valid.subject, ...changes },
      }),
      { ok: false, code: "policy_mismatch" },
    );
  }
});

test("duplicate evidence and competing current records are rejected", () => {
  const valid = fixture();

  for (const duplicate of [
    valid.evidence[0],
    {
      ...valid.evidence[0],
      evidenceId: "e".repeat(24),
    },
  ]) {
    assert.deepEqual(
      evaluateSellerVerificationRequirements({
        ...valid,
        evidence: [...valid.evidence, duplicate],
      }),
      { ok: false, code: "duplicate_evidence" },
    );
  }
});

test("invalid policies and fabricated authority fields are rejected", () => {
  const valid = fixture();

  for (const input of [
    null,
    {
      ...valid,
      policy: null,
    },
    {
      ...valid,
      policy: { ...valid.policy, requirements: [] },
    },
    {
      ...valid,
      policy: {
        ...valid.policy,
        requirements: [
          ...valid.policy.requirements,
          ...valid.policy.requirements,
        ],
      },
    },
    {
      ...valid,
      evaluatedAt: "yesterday",
    },
    {
      ...valid,
      approved: true,
    },
    {
      ...valid,
      evidence: [{
        ...valid.evidence[0],
        rawDocument: "private data",
      }],
    },
  ]) {
    assert.deepEqual(
      evaluateSellerVerificationRequirements(input),
      { ok: false, code: "invalid" },
    );
  }
});

test("accepted evidence requires attributable review metadata", () => {
  const valid = fixture();

  for (const changes of [
    { reviewRecordId: null },
    { reviewedAt: null },
    { reviewedAt: "2026-12-02T00:00:00.000Z" },
    { expiresAt: "2026-11-24T00:00:00.000Z" },
  ]) {
    assert.deepEqual(
      evaluateSellerVerificationRequirements({
        ...valid,
        evidence: [{ ...valid.evidence[0], ...changes }],
      }),
      { ok: false, code: "invalid" },
    );
  }
});

test("all required evidence must be satisfied", () => {
  const valid = fixture();

  valid.policy.requirements.push({
    requirementId: "second-requirement",
    requiresExpiry: false,
    maxAgeDays: 30,
  });

  const result =
    evaluateSellerVerificationRequirements(valid);

  assert.ok(result.ok);
  assert.equal(result.evidenceRequirementsMet, false);
  assert.deepEqual(result.requirements, [
    {
      requirementId: "test-requirement",
      status: "accepted",
    },
    {
      requirementId: "second-requirement",
      status: "missing",
    },
  ]);
});


import {
  selectPublishedSellerVerificationRevision,
} from "./seller-verification-policy";

function publicationFixture() {
  const { policy } = fixture();

  return {
    scope: {
      policyId: policy.policyId,
      marketId: policy.marketId,
      sellerType: policy.sellerType,
    },

    latestPublication: {
      policyId: policy.policyId,
      policyRevision: policy.policyRevision,
      revisionId: "e".repeat(24),
      publicationSequence: 1,
      marketId: policy.marketId,
      sellerType: policy.sellerType,
      action: "publish",
      actorUserId: "f".repeat(24),
      approvalRecordId: "1".repeat(24),
      recordedAt: "2026-11-30T00:00:00.000Z",
    },

    candidate: {
      revisionId: "e".repeat(24),
      policy,
    },

    evaluatedAt: "2026-12-01T00:00:00.000Z",
  };
}

test("structural selection binds the exact published revision", () => {
  const valid = publicationFixture();

  assert.deepEqual(
    selectPublishedSellerVerificationRevision(valid),
    {
      ok: true,
      policy: valid.candidate.policy,
      revisionId: valid.candidate.revisionId,
      publicationSequence: 1,
      approvalRecordId:
        valid.latestPublication.approvalRecordId,
    },
  );
});

test("candidate existence does not establish publication", () => {
  const valid = publicationFixture();

  assert.deepEqual(
    selectPublishedSellerVerificationRevision({
      ...valid,
      latestPublication: null,
    }),
    { ok: false, code: "unpublished" },
  );
});

test("withdrawal never falls back to an older policy", () => {
  const valid = publicationFixture();

  assert.deepEqual(
    selectPublishedSellerVerificationRevision({
      ...valid,
      latestPublication: {
        ...valid.latestPublication,
        action: "withdraw",
        publicationSequence: 2,
        approvalRecordId: null,
      },
    }),
    { ok: false, code: "withdrawn" },
  );
});

test("different candidate revisions cannot replace a publication", () => {
  const valid = publicationFixture();

  for (const candidate of [
    null,
    {
      ...valid.candidate,
      revisionId: "2".repeat(24),
    },
    {
      ...valid.candidate,
      policy: {
        ...valid.candidate.policy,
        policyRevision:
          valid.candidate.policy.policyRevision + 1,
      },
    },
    {
      ...valid.candidate,
      policy: {
        ...valid.candidate.policy,
        marketId: "foreign-market",
      },
    },
  ]) {
    assert.deepEqual(
      selectPublishedSellerVerificationRevision({
        ...valid,
        candidate,
      }),
      { ok: false, code: "publication_mismatch" },
    );
  }
});

test("foreign scope and future publication are rejected", () => {
  const valid = publicationFixture();

  for (const changes of [
    { policyId: "2".repeat(24) },
    { marketId: "foreign-market" },
    { sellerType: "individual" },
    { recordedAt: "2026-12-02T00:00:00.000Z" },
  ]) {
    assert.deepEqual(
      selectPublishedSellerVerificationRevision({
        ...valid,
        latestPublication: {
          ...valid.latestPublication,
          ...changes,
        },
      }),
      { ok: false, code: "publication_mismatch" },
    );
  }
});

test("missing approval references and injected authority are invalid", () => {
  const valid = publicationFixture();

  for (const changes of [
    { approvalRecordId: null },
    { publicationSequence: 0 },
    { actorUserId: null },
    { approved: true },
    { action: "unknown" },
  ]) {
    assert.deepEqual(
      selectPublishedSellerVerificationRevision({
        ...valid,
        latestPublication: {
          ...valid.latestPublication,
          ...changes,
        },
      }),
      { ok: false, code: "invalid" },
    );
  }
});
