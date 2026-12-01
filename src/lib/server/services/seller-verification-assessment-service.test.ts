import assert from "node:assert/strict";
import { test } from "node:test";
import type { ClientSession } from "mongoose";

import {
  assessSellerVerification,
  type AssessmentRepository,
} from "./seller-verification-assessment-service";

const id = (value: string) => value.repeat(24);

const userId = id("a");
const adminId = id("b");
const applicationId = id("c");
const policyId = id("d");
const evidenceId = id("e");

const submittedAt = "2026-11-29T00:00:00.000Z";
const reviewedAt = "2026-11-30T00:00:00.000Z";
const evaluatedAt = "2026-12-01T00:00:00.000Z";
const expiry = "2027-01-01T00:00:00.000Z";

const application = {
  applicationId,
  userId,
  applicationVersion: 1,
  identityRevision: 1,
  verificationSubjectRevision: 1,
  sellerType: "business",
  status: "underReview",
  updatedAt: evaluatedAt,
};

const subject = {
  applicationId,
  userId,
  createdBy: userId,
  applicationVersion: 1,
  subjectRevision: 1,
  sourceIdentityRevision: 1,
  sourceApplicationUpdatedAt: submittedAt,
  marketId: "test-market",
  sellerType: "business",
};

const policy = {
  policyId,
  policyRevision: 1,
  marketId: subject.marketId,
  sellerType: "business" as const,

  requirements: [
    {
      requirementId: "test-evidence-a",
      requiresExpiry: true,
      maxAgeDays: 30,
    },
    {
      requirementId: "test-evidence-b",
      requiresExpiry: false,
      maxAgeDays: null,
    },
  ],
};

const effective = {
  ok: true as const,
  policy,
  revisionId: id("f"),
  publicationSequence: 1,
  evaluatedAt,
};

const evidence = {
  evidenceId,
  applicationId,
  applicationVersion: 1,
  subjectRevision: 1,
  policyId,
  policyRevision: 1,
  requirementId: "test-evidence-a",
  evidenceRevision: 1,
  userId,
  submittedBy: userId,
  assetRecordId: id("1"),
  submittedAt,
};

const accepted = {
  reviewRecordId: id("2"),
  evidenceId,
  reviewSequence: 1,
  reviewerUserId: adminId,
  sourceRecordId: id("3"),
  sourceVersion: 1,
  rationaleRecordId: id("4"),
  status: "accepted",
  reviewedAt,
  expiresAt: expiry,
};

const command = { applicationId };

function setup(
  overrides: Partial<AssessmentRepository> = {},
) {
  const session = {} as ClientSession;
  const calls: string[] = [];

  const repository: AssessmentRepository = {
    connect: async () => {
      calls.push("connect");
    },

    async runTransaction<T>(
      work: (active: ClientSession) => Promise<T>,
    ): Promise<T> {
      return work(session);
    },

    findAccountStatus: async () => "active",

    listActiveGrants: async () => [{
      userId: adminId,
      role: "admin",
      status: "active",
      scopeId: null,
    }],

    findReviewApplication: async () => application,
    findLatestSubject: async () => subject,

    resolvePolicy: async (scope, validator, active) => {
      assert.equal(active, session);
      assert.equal(typeof validator, "function");
      assert.deepEqual(scope, {
        marketId: subject.marketId,
        sellerType: subject.sellerType,
      });
      calls.push("policy");
      return effective;
    },

    findLatestEvidence: async (scope, active) => {
      assert.equal(active, session);
      assert.equal(scope.policyId, policyId);
      assert.equal(scope.subjectRevision, 1);

      calls.push(scope.requirementId);

      return scope.requirementId ===
        evidence.requirementId
        ? evidence
        : null;
    },

    findLatestReview: async (target, active) => {
      assert.equal(active, session);
      assert.equal(target, evidenceId);
      return accepted;
    },

    ...overrides,
  };

  return {
    calls,
    deps: {
      repository,
      resolveUserId: async () => userId,

      // Synthetic test-only validation adapters.
      validateGovernance: async () => true,

      authorizeAssessment: async (
        context: unknown,
        active: ClientSession,
      ) => {
        assert.equal(active, session);
        assert.ok(Object.isFrozen(context));
        calls.push("scope");
        return true;
      },

      validateAcceptedEvidence: async (
        context: unknown,
        active: ClientSession,
      ) => {
        assert.equal(active, session);
        assert.ok(Object.isFrozen(context));
        calls.push("validate-evidence");
        return true;
      },
    },
  };
}

test("assessment requires every trusted authorization adapter", async () => {
  const { deps, calls } = setup();

  for (const changes of [
    { authorizeAssessment: undefined },
    { validateGovernance: undefined },
    { validateAcceptedEvidence: undefined },
  ]) {
    assert.deepEqual(
      await assessSellerVerification(
        command, { ...deps, ...changes },
      ),
      { ok: false, code: "authorization_required" },
    );
  }

  assert.deepEqual(calls, []);
});

test("assessment rejects caller-selected policy, evidence, actor and time", async () => {
  const { deps, calls } = setup();

  for (const changes of [
    { userId },
    { policyId },
    { evidenceId },
    { evaluatedAt },
    { role: "admin" },
    { evidenceRequirementsMet: true },
  ]) {
    assert.deepEqual(
      await assessSellerVerification(
        { ...command, ...changes }, deps,
      ),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(calls, []);
});

test("owned assessment returns only safe requirement statuses", async () => {
  const { deps, calls } = setup();

  const result =
    await assessSellerVerification(command, deps);

  assert.deepEqual(result, {
    ok: true,
    applicationId,
    applicationVersion: 1,
    subjectRevision: 1,
    policyId,
    policyRevision: 1,
    publicationSequence: 1,
    updatedAt: evaluatedAt,
    evaluatedAt,
    evidenceRequirementsMet: false,
    requirements: [
      {
        requirementId: "test-evidence-a",
        status: "accepted",
      },
      {
        requirementId: "test-evidence-b",
        status: "missing",
      },
    ],
  });

  assert.deepEqual(calls, [
    "connect",
    "scope",
    "policy",
    "test-evidence-a",
    "validate-evidence",
    "test-evidence-b",
    "policy",
  ]);

  const serialized = JSON.stringify(result);

  for (const value of [
    userId,
    adminId,
    evidenceId,
    evidence.assetRecordId,
    accepted.sourceRecordId,
    accepted.rationaleRecordId,
  ]) {
    assert.equal(serialized.includes(value), false);
  }
});

test("active platform admin can assess another applicant", async () => {
  const { deps } = setup();

  assert.equal(
    (await assessSellerVerification(command, {
      ...deps,
      resolveUserId: async () => adminId,
    })).ok,
    true,
  );
});

test("ordinary foreign and scoped accounts cannot inspect assessment", async () => {
  for (const grants of [
    [],
    [{
      userId: adminId,
      role: "admin" as const,
      status: "active" as const,
      scopeId: id("5"),
    }],
    [{
      userId: adminId,
      role: "admin" as const,
      status: "revoked" as const,
      scopeId: null,
    }],
  ]) {
    const { deps } = setup({
      listActiveGrants: async () => grants,
    });

    assert.deepEqual(
      await assessSellerVerification(command, {
        ...deps,
        resolveUserId: async () => adminId,
      }),
      { ok: false, code: "not_found" },
    );
  }
});

test("inactive accounts and terminal application states are denied", async () => {
  const inactive = setup({
    findAccountStatus: async () => "suspended",
  });

  assert.deepEqual(
    await assessSellerVerification(command, inactive.deps),
    { ok: false, code: "forbidden" },
  );

  for (const status of [
    "approved", "rejected", "withdrawn",
  ]) {
    const { deps } = setup({
      findReviewApplication: async () => ({
        ...application,
        status,
      }),
    });

    assert.deepEqual(
      await assessSellerVerification(command, deps),
      { ok: false, code: "conflict" },
    );
  }
});

test("missing and stale verification subjects are denied", async () => {
  for (const current of [
    null,
    { ...subject, userId: id("5") },
    { ...subject, subjectRevision: 2 },
    { ...subject, sourceIdentityRevision: 2 },
    { ...subject, sellerType: "individual" },
  ]) {
    const { deps } = setup({
      findLatestSubject: async () => current,
    });

    assert.deepEqual(
      await assessSellerVerification(command, deps),
      { ok: false, code: "subject_stale" },
    );
  }
});

test("market authorization denial prevents policy resolution", async () => {
  const { deps, calls } = setup();

  assert.deepEqual(
    await assessSellerVerification(command, {
      ...deps,
      authorizeAssessment: async () => false,
    }),
    { ok: false, code: "authorization_denied" },
  );

  assert.deepEqual(calls, ["connect"]);
});

test("unavailable effective policy cannot produce readiness", async () => {
  for (const code of [
    "unpublished",
    "withdrawn",
    "approval_invalid",
    "governance_denied",
  ] as const) {
    const { deps } = setup({
      resolvePolicy: async () => ({
        ok: false,
        code,
      }),
    });

    assert.deepEqual(
      await assessSellerVerification(command, deps),
      { ok: false, code: "policy_unavailable" },
    );
  }
});

test("foreign evidence records fail closed", async () => {
  for (const changes of [
    { userId: id("5") },
    { applicationId: id("5") },
    { subjectRevision: 2 },
    { policyRevision: 2 },
    { requirementId: "unknown-requirement" },
  ]) {
    const { deps } = setup({
      findLatestEvidence: async () => ({
        ...evidence,
        ...changes,
      }),
    });

    assert.deepEqual(
      await assessSellerVerification(command, deps),
      { ok: false, code: "unavailable" },
    );
  }
});

test("foreign and self-attributed reviews cannot establish acceptance", async () => {
  for (const changes of [
    { evidenceId: id("5") },
    { reviewerUserId: userId },
    { reviewSequence: 99 },
  ]) {
    const { deps } = setup({
      findLatestReview: async () => ({
        ...accepted,
        ...changes,
      }),
    });

    assert.deepEqual(
      await assessSellerVerification(command, deps),
      { ok: false, code: "unavailable" },
    );
  }
});

test("replacement and revoked evidence never inherit earlier acceptance", async () => {
  for (const review of [
    null,
    {
      ...accepted,
      status: "revoked",
      reviewSequence: 2,
      expiresAt: null,
    },
    {
      ...accepted,
      status: "rejected",
      expiresAt: null,
    },
  ]) {
    const { deps } = setup({
      findLatestReview: async () => review,
    });

    const result =
      await assessSellerVerification(command, deps);

    assert.ok(result.ok);
    assert.equal(result.evidenceRequirementsMet, false);
    assert.equal(
      result.requirements[0].status,
      review?.status ?? "pending",
    );
  }
});

test("accepted evidence requires independent validity validation", async () => {
  const { deps } = setup();

  assert.deepEqual(
    await assessSellerVerification(command, {
      ...deps,
      validateAcceptedEvidence: async () => false,
    }),
    {
      ok: false,
      code: "evidence_validation_failed",
    },
  );
});

test("expiry during assessment is evaluated using refreshed policy time", async () => {
  let reads = 0;

  const { deps } = setup({
    resolvePolicy: async () => ({
      ...effective,
      evaluatedAt:
        ++reads === 1 ? evaluatedAt : expiry,
    }),
  });

  const result =
    await assessSellerVerification(command, deps);

  assert.ok(result.ok);
  assert.equal(result.evidenceRequirementsMet, false);
  assert.equal(result.requirements[0].status, "expired");
  assert.equal(result.evaluatedAt, expiry);
});

test("governance invalidation during assessment blocks the result", async () => {
  let reads = 0;

  const { deps } = setup({
    resolvePolicy: async () =>
      ++reads === 1
        ? effective
        : { ok: false, code: "approval_invalid" },
  });

  assert.deepEqual(
    await assessSellerVerification(command, deps),
    { ok: false, code: "policy_unavailable" },
  );
});

test("policy changes and backward evaluation time cannot be mixed", async () => {
  for (const changes of [
    { publicationSequence: 2 },
    { evaluatedAt: reviewedAt },
    { revisionId: id("5") },
  ]) {
    let reads = 0;

    const { deps } = setup({
      resolvePolicy: async () =>
        ++reads === 1
          ? effective
          : { ...effective, ...changes },
    });

    assert.deepEqual(
      await assessSellerVerification(command, deps),
      { ok: false, code: "conflict" },
    );
  }
});

test("all requirements must be accepted to satisfy verification", async () => {
  const otherEvidenceId = id("5");

  const { deps } = setup({
    findLatestEvidence: async scope => ({
      ...evidence,
      requirementId: scope.requirementId,

      evidenceId:
        scope.requirementId === "test-evidence-a"
          ? evidenceId
          : otherEvidenceId,
    }),

    findLatestReview: async target => ({
      ...accepted,
      evidenceId: target,

      reviewRecordId:
        target === evidenceId
          ? accepted.reviewRecordId
          : id("6"),
    }),
  });

  const result =
    await assessSellerVerification(command, deps);

  assert.ok(result.ok);
  assert.equal(result.evidenceRequirementsMet, true);
  assert.equal("approved" in result, false);

  assert.deepEqual(
    result.requirements.map(item => item.status),
    ["accepted", "accepted"],
  );
});

test("database and validation failures return safe errors", async () => {
  const failed = setup({
    findLatestReview: async () => {
      throw new Error("Private database failure");
    },
  });

  assert.deepEqual(
    await assessSellerVerification(command, failed.deps),
    { ok: false, code: "unavailable" },
  );

  const validator = setup();

  assert.deepEqual(
    await assessSellerVerification(command, {
      ...validator.deps,

      validateAcceptedEvidence: async () => {
        throw new Error("Private source failure");
      },
    }),
    { ok: false, code: "unavailable" },
  );
});
