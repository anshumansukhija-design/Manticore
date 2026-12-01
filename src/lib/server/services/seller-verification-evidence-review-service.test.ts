import assert from "node:assert/strict";
import { test } from "node:test";
import type { ClientSession } from "mongoose";

import {
  reviewSellerVerificationEvidence,
  type EvidenceReviewRepository,
} from "./seller-verification-evidence-review-service";

const id = (value: string) => value.repeat(24);

const userId = id("a");
const reviewerId = id("b");
const applicationId = id("c");
const policyId = id("d");
const evidenceId = id("e");

const updatedAt = "2026-12-01T00:00:00.000Z";
const now = "2026-12-01T01:00:00.000Z";
const expiry = "2027-01-01T00:00:00.000Z";

const application = {
  applicationId,
  userId,
  applicationVersion: 1,
  identityRevision: 1,
  verificationSubjectRevision: 1,
  sellerType: "business",
  status: "underReview",
  updatedAt,
};

const subject = {
  applicationId,
  userId,
  applicationVersion: 1,
  subjectRevision: 1,
  marketId: "test-market",
  sellerType: "business",
  createdBy: userId,
  sourceIdentityRevision: 1,
  sourceApplicationUpdatedAt:
    "2026-11-30T00:00:00.000Z",
};

const evidence = {
  evidenceId,
  applicationId,
  applicationVersion: 1,
  subjectRevision: 1,
  policyId,
  policyRevision: 1,
  requirementId: "test-evidence",
  evidenceRevision: 1,
  userId,
  submittedBy: userId,
  assetRecordId: id("f"),
  submittedAt: updatedAt,
};

const policy = {
  policyId,
  policyRevision: 1,
  marketId: subject.marketId,
  sellerType: "business" as const,
  requirements: [{
    requirementId: evidence.requirementId,
    requiresExpiry: true,
    maxAgeDays: 30,
  }],
};

const effective = {
  ok: true as const,
  policy,
  revisionId: id("1"),
  publicationSequence: 1,
  evaluatedAt: now,
};

const command = {
  applicationId,
  expectedUpdatedAt: updatedAt,
  expectedSubjectRevision: 1,
  expectedPolicyId: policyId,
  expectedPolicyRevision: 1,
  expectedPublicationSequence: 1,
  requirementId: evidence.requirementId,
  evidenceId,
  expectedEvidenceRevision: 1,
  expectedReviewSequence: 0,
  status: "accepted",
  sourceRecordId: id("2"),
  sourceVersion: 1,
  rationaleRecordId: id("3"),
  expiresAt: expiry,
};

const accepted = {
  reviewRecordId: id("4"),
  evidenceId,
  reviewSequence: 1,
  reviewerUserId: reviewerId,
  sourceRecordId: command.sourceRecordId,
  sourceVersion: 1,
  rationaleRecordId: command.rationaleRecordId,
  status: "accepted",
  reviewedAt: "2026-12-01T00:30:00.000Z",
  expiresAt: expiry,
};

const revokeCommand = {
  ...command,
  status: "revoked",
  expectedPublicationSequence: null,
  expectedReviewSequence: 1,
  expiresAt: null,
};

function setup(
  overrides: Partial<EvidenceReviewRepository> = {},
) {
  const session = {} as ClientSession;
  const calls: string[] = [];

  const reviews: Parameters<
    EvidenceReviewRepository["appendReview"]
  >[0][] = [];

  const repository: EvidenceReviewRepository = {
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
      userId: reviewerId,
      role: "admin",
      status: "active",
      scopeId: null,
    }],

    findReviewApplication: async () => application,
    findLatestSubject: async () => subject,
    findLatestEvidence: async () => evidence,
    findLatestReview: async () => null,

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

    advanceApplication: async (_, time, active) => {
      assert.equal(active, session);
      assert.ok(time.getTime() > Date.parse(updatedAt));
      calls.push("application");
      return true;
    },

    appendReview: async (record, active) => {
      assert.equal(active, session);
      reviews.push(record);
      calls.push("review");
    },

    appendReviewAudit: async (
      record, target, requestId, active,
    ) => {
      assert.equal(active, session);
      assert.equal(target, applicationId);
      assert.equal(
        record.reviewRecordId,
        reviews[0].reviewRecordId,
      );
      assert.ok(requestId);
      calls.push("audit");
    },

    ...overrides,
  };

  return {
    calls,
    reviews,
    deps: {
      repository,
      resolveUserId: async () => reviewerId,
      now: () => new Date(now),

      // Synthetic authorization fixtures only.
      validateGovernance: async () => true,

      authorizeReview: async (
        context: unknown,
        active: ClientSession,
      ) => {
        assert.equal(active, session);
        assert.ok(Object.isFrozen(context));
        calls.push("authorization");
        return true;
      },
    },
  };
}

test("review is disabled without mandatory authorization", async () => {
  const { deps, calls } = setup();

  for (const changes of [
    { authorizeReview: undefined },
    { validateGovernance: undefined },
  ]) {
    assert.deepEqual(
      await reviewSellerVerificationEvidence(
        command, { ...deps, ...changes },
      ),
      { ok: false, code: "authorization_required" },
    );
  }

  assert.deepEqual(calls, []);
});

test("review rejects injected authority and invalid decisions", async () => {
  const { deps, calls } = setup();

  for (const changes of [
    { reviewerUserId: reviewerId },
    { userId },
    { reviewedAt: now },
    { approved: true },
    { sourceVerified: true },
    { documentData: "synthetic-data" },
    { status: "pending" },
    { sourceVersion: 0 },
    { expectedReviewSequence: -1 },
    { status: "rejected", expiresAt: expiry },
    { status: "revoked", expiresAt: null },
  ]) {
    assert.deepEqual(
      await reviewSellerVerificationEvidence(
        { ...command, ...changes }, deps,
      ),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(calls, []);
});

test("authorized acceptance appends review and audit in order", async () => {
  const { deps, calls, reviews } = setup();

  const result =
    await reviewSellerVerificationEvidence(command, deps);

  assert.ok(result.ok);

  assert.deepEqual(result, {
    ok: true,
    evidenceId,
    reviewRecordId: reviews[0].reviewRecordId,
    reviewSequence: 1,
    status: "accepted",
    expiresAt: expiry,
    updatedAt: now,
  });

  assert.equal(reviews[0].reviewerUserId, reviewerId);
  assert.equal(reviews[0].reviewedAt, now);

  assert.deepEqual(calls, [
    "connect",
    "authorization",
    "policy",
    "application",
    "review",
    "audit",
  ]);

  assert.equal("sourceRecordId" in result, false);
  assert.equal("rationaleRecordId" in result, false);
  assert.equal("approved" in result, false);
});

test("inactive non-admin and scoped administrators cannot review", async () => {
  const cases: Partial<EvidenceReviewRepository>[] = [
    { findAccountStatus: async () => "suspended" },
    { listActiveGrants: async () => [] },

    {
      listActiveGrants: async () => [{
        userId: reviewerId,
        role: "admin",
        status: "revoked",
        scopeId: null,
      }],
    },

    {
      listActiveGrants: async () => [{
        userId: reviewerId,
        role: "admin",
        status: "active",
        scopeId: id("5"),
      }],
    },

    {
      listActiveGrants: async () => [{
        userId: reviewerId,
        role: "support",
        status: "active",
        scopeId: null,
      }],
    },
  ];

  for (const overrides of cases) {
    const { deps, reviews } = setup(overrides);

    assert.deepEqual(
      await reviewSellerVerificationEvidence(
        command, deps,
      ),
      { ok: false, code: "forbidden" },
    );

    assert.deepEqual(reviews, []);
  }
});

test("administrators cannot review their own applications", async () => {
  const { deps, reviews } = setup({
    findReviewApplication: async () => ({
      ...application,
      userId: reviewerId,
    }),
  });

  assert.deepEqual(
    await reviewSellerVerificationEvidence(
      command, deps,
    ),
    { ok: false, code: "forbidden" },
  );

  assert.deepEqual(reviews, []);
});

test("inactive applicants cannot receive acceptance", async () => {
  const { deps } = setup({
    findAccountStatus: async target =>
      target === reviewerId
        ? "active"
        : "suspended",
  });

  assert.deepEqual(
    await reviewSellerVerificationEvidence(
      command, deps,
    ),
    { ok: false, code: "forbidden" },
  );
});

test("initial review requires the under-review state", async () => {
  for (const status of [
    "draft", "submitted", "needsInformation",
    "approved", "withdrawn", "rejected",
  ]) {
    const { deps, reviews } = setup({
      findReviewApplication: async () => ({
        ...application,
        status,
      }),
    });

    assert.deepEqual(
      await reviewSellerVerificationEvidence(
        command, deps,
      ),
      { ok: false, code: "conflict" },
    );

    assert.deepEqual(reviews, []);
  }
});

test("outdated subject and material identity changes prevent review", async () => {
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
      await reviewSellerVerificationEvidence(
        command, deps,
      ),
      { ok: false, code: "subject_stale" },
    );
  }
});

test("superseded evidence cannot receive a current review", async () => {
  const { deps } = setup({
    findLatestEvidence: async () => ({
      ...evidence,
      evidenceId: id("5"),
      evidenceRevision: 2,
    }),
  });

  assert.deepEqual(
    await reviewSellerVerificationEvidence(
      command, deps,
    ),
    { ok: false, code: "conflict" },
  );
});

test("invalid or withdrawn policy blocks new acceptance", async () => {
  const unavailable = setup({
    resolvePolicy: async () => ({
      ok: false,
      code: "withdrawn",
    }),
  });

  assert.deepEqual(
    await reviewSellerVerificationEvidence(
      command, unavailable.deps,
    ),
    { ok: false, code: "policy_unavailable" },
  );

  const outdated = setup({
    resolvePolicy: async () => ({
      ...effective,
      publicationSequence: 2,
    }),
  });

  assert.deepEqual(
    await reviewSellerVerificationEvidence(
      command, outdated.deps,
    ),
    { ok: false, code: "conflict" },
  );
});

test("required expiry cannot be omitted", async () => {
  const { deps, reviews } = setup();

  assert.deepEqual(
    await reviewSellerVerificationEvidence({
      ...command,
      expiresAt: null,
    }, deps),
    { ok: false, code: "expiry_required" },
  );

  assert.deepEqual(reviews, []);
});

test("pending evidence may be rejected without an expiry", async () => {
  const { deps, reviews } = setup();

  const result =
    await reviewSellerVerificationEvidence({
      ...command,
      status: "rejected",
      expiresAt: null,
    }, deps);

  assert.ok(result.ok);
  assert.equal(result.status, "rejected");
  assert.equal(result.expiresAt, null);
  assert.equal(reviews[0].status, "rejected");
});

test("accepted evidence may be revoked without an active policy", async () => {
  const { deps, calls, reviews } = setup({
    findLatestReview: async () => accepted,

    findReviewApplication: async () => ({
      ...application,
      status: "needsInformation",
    }),

    findAccountStatus: async target =>
      target === reviewerId
        ? "active"
        : "suspended",

    resolvePolicy: async () => {
      assert.fail("Revocation must not require active policy");
    },
  });

  const result =
    await reviewSellerVerificationEvidence(
      revokeCommand,
      {
        ...deps,
        validateGovernance: undefined,
      },
    );

  assert.ok(result.ok);
  assert.equal(result.status, "revoked");
  assert.equal(result.reviewSequence, 2);
  assert.equal(reviews[0].expiresAt, null);

  assert.deepEqual(calls, [
    "connect",
    "authorization",
    "application",
    "review",
    "audit",
  ]);
});

test("rejected revoked and already accepted evidence cannot be accepted again", async () => {
  for (const previous of [
    accepted,
    {
      ...accepted,
      status: "rejected",
      expiresAt: null,
    },
    {
      ...accepted,
      status: "revoked",
      expiresAt: null,
      reviewSequence: 2,
    },
  ]) {
    const { deps } = setup({
      findLatestReview: async () => previous,
    });

    assert.deepEqual(
      await reviewSellerVerificationEvidence({
        ...command,
        expectedReviewSequence:
          previous.reviewSequence,
      }, deps),
      { ok: false, code: "conflict" },
    );
  }
});

test("pending evidence cannot be revoked", async () => {
  const { deps } = setup();

  assert.deepEqual(
    await reviewSellerVerificationEvidence({
      ...revokeCommand,
      expectedReviewSequence: 0,
    }, deps),
    { ok: false, code: "conflict" },
  );
});

test("foreign and malformed review history fail closed", async () => {
  for (const previous of [
    { ...accepted, evidenceId: id("5") },
    { ...accepted, reviewerUserId: userId },
    {
      ...accepted,
      reviewedAt: "2026-11-29T00:00:00.000Z",
    },
  ]) {
    const { deps } = setup({
      findLatestReview: async () => previous,
    });

    assert.deepEqual(
      await reviewSellerVerificationEvidence(
        revokeCommand, deps,
      ),
      { ok: false, code: "unavailable" },
    );
  }
});

test("trusted review denial prevents all review writes", async () => {
  const { deps, reviews, calls } = setup();

  assert.deepEqual(
    await reviewSellerVerificationEvidence(
      command,
      {
        ...deps,
        authorizeReview: async () => false,
      },
    ),
    { ok: false, code: "authorization_denied" },
  );

  assert.deepEqual(reviews, []);
  assert.deepEqual(calls, ["connect"]);
});

test("stale revisions and competing parent changes prevent writes", async () => {
  const { deps, reviews } = setup();

  for (const changes of [
    { expectedReviewSequence: 1 },
    { expectedEvidenceRevision: 2 },
    { expectedSubjectRevision: 2 },
    {
      expectedUpdatedAt:
        "2026-11-29T00:00:00.000Z",
    },
  ]) {
    assert.deepEqual(
      await reviewSellerVerificationEvidence({
        ...command,
        ...changes,
      }, deps),
      { ok: false, code: "conflict" },
    );
  }

  const competing = setup({
    advanceApplication: async () => false,
  });

  assert.deepEqual(
    await reviewSellerVerificationEvidence(
      command, competing.deps,
    ),
    { ok: false, code: "conflict" },
  );

  assert.deepEqual(reviews, []);
  assert.deepEqual(competing.reviews, []);
});

test("expiry during authorization prevents acceptance", async () => {
  const { deps, reviews } = setup();

  const times = [
    new Date(now),
    new Date(expiry),
  ];

  assert.deepEqual(
    await reviewSellerVerificationEvidence(
      command,
      {
        ...deps,
        now: () => times.shift() ?? new Date(expiry),
      },
    ),
    { ok: false, code: "invalid" },
  );

  assert.deepEqual(reviews, []);
});

test("database conflicts and audit failure never return successful review", async () => {
  const duplicate = setup({
    appendReview: async () => {
      throw { code: 11000 };
    },
  });

  assert.deepEqual(
    await reviewSellerVerificationEvidence(
      command, duplicate.deps,
    ),
    { ok: false, code: "conflict" },
  );

  const failure = setup({
    appendReviewAudit: async () => {
      throw new Error("Private audit failure");
    },
  });

  assert.deepEqual(
    await reviewSellerVerificationEvidence(
      command, failure.deps,
    ),
    { ok: false, code: "unavailable" },
  );
});
