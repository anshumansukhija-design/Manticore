import assert from "node:assert/strict";
import { test } from "node:test";
import type { ClientSession } from "mongoose";

import {
  submitSellerVerificationEvidence,
  type EvidenceSubmissionRepository,
} from "./seller-verification-evidence-submission-service";

import {
  projectSellerVerificationEvidence,
} from "../models/seller-verification-evidence";

const id = (value: string) => value.repeat(24);

const userId = id("a");
const applicationId = id("b");
const policyId = id("c");
const assetRecordId = id("d");

const updatedAt = "2026-12-01T00:00:00.000Z";
const evaluatedAt = "2026-12-01T00:01:00.000Z";

const application = {
  applicationId,
  userId,
  applicationVersion: 1,
  identityRevision: 1,
  verificationSubjectRevision: 1,
  sellerType: "business",
  status: "draft",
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
  sourceApplicationUpdatedAt: updatedAt,
};

const policy = {
  policyId,
  policyRevision: 1,
  marketId: subject.marketId,
  sellerType: "business" as const,
  requirements: [{
    requirementId: "test-evidence",
    requiresExpiry: true,
    maxAgeDays: 30,
  }],
};

const effective = {
  ok: true as const,
  policy,
  revisionId: id("e"),
  publicationSequence: 1,
  evaluatedAt,
};

const command = {
  applicationId,
  expectedUpdatedAt: updatedAt,
  expectedSubjectRevision: 1,
  expectedPolicyId: policyId,
  expectedPolicyRevision: 1,
  expectedPublicationSequence: 1,
  expectedEvidenceRevision: 0,
  requirementId: "test-evidence",
  assetRecordId,
};

const earlier = {
  evidenceId: id("f"),
  applicationId,
  applicationVersion: 1,
  subjectRevision: 1,
  policyId,
  policyRevision: 1,
  requirementId: command.requirementId,
  evidenceRevision: 1,
  userId,
  submittedBy: userId,
  assetRecordId: id("1"),
  submittedAt: updatedAt,
};

function setup(
  overrides: Partial<EvidenceSubmissionRepository> = {},
) {
  const session = {} as ClientSession;
  const calls: string[] = [];

  const records: Parameters<
    EvidenceSubmissionRepository["appendEvidence"]
  >[0][] = [];

  const repository: EvidenceSubmissionRepository = {
    connect: async () => {
      calls.push("connect");
    },

    async runTransaction<T>(
      work: (active: ClientSession) => Promise<T>,
    ): Promise<T> {
      return work(session);
    },

    findAccountStatus: async () => "active",

    findApplication: async (target, owner, active) => {
      assert.equal(target, applicationId);
      assert.equal(owner, userId);
      assert.equal(active, session);
      return application;
    },

    findLatestSubject: async (_, active) => {
      assert.equal(active, session);
      return subject;
    },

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
      return null;
    },

    advanceApplication: async (_, time, active) => {
      assert.equal(active, session);
      assert.ok(time.getTime() > Date.parse(updatedAt));
      calls.push("application");
      return true;
    },

    appendEvidence: async (record, active) => {
      assert.equal(active, session);
      records.push(record);
      calls.push("evidence");
    },

    appendAudit: async (record, requestId, active) => {
      assert.equal(active, session);
      assert.equal(record.evidenceId, records[0].evidenceId);
      assert.ok(requestId);
      calls.push("audit");
    },

    ...overrides,
  };

  return {
    calls,
    records,
    deps: {
      repository,
      resolveUserId: async () => userId,

      // Synthetic adapters only.
      validateGovernance: async () => true,

      authorizeSubmission: async (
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

test("submission requires trusted asset and governance authorization", async () => {
  const { deps, calls } = setup();

  for (const changes of [
    { authorizeSubmission: undefined },
    { validateGovernance: undefined },
  ]) {
    assert.deepEqual(
      await submitSellerVerificationEvidence(
        command,
        { ...deps, ...changes },
      ),
      { ok: false, code: "authorization_required" },
    );
  }

  assert.deepEqual(calls, []);
});

test("strict commands reject client authority and raw documents", async () => {
  const { deps, calls } = setup();

  for (const changes of [
    { userId },
    { sellerType: "individual" },
    { status: "accepted" },
    { reviewedAt: evaluatedAt },
    { approved: true },
    { documentData: "synthetic-data" },
    { expectedEvidenceRevision: -1 },
    { expectedSubjectRevision: 0 },
  ]) {
    assert.deepEqual(
      await submitSellerVerificationEvidence(
        { ...command, ...changes },
        deps,
      ),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(calls, []);
});

test("authorized submission appends pending evidence and audit in one session", async () => {
  const { deps, calls, records } = setup();

  const result =
    await submitSellerVerificationEvidence(
      command, deps,
    );

  assert.ok(result.ok);

  assert.deepEqual(result, {
    ok: true,
    evidenceId: records[0].evidenceId,
    evidenceRevision: 1,
    requirementId: command.requirementId,
    status: "pending",
    updatedAt: evaluatedAt,
  });

  assert.equal(records[0].userId, userId);
  assert.equal(records[0].submittedBy, userId);
  assert.equal(records[0].assetRecordId, assetRecordId);

  assert.deepEqual(calls, [
    "connect",
    "authorization",
    "policy",
    "application",
    "evidence",
    "audit",
  ]);

  assert.equal("assetRecordId" in result, false);
});

test("inactive and foreign accounts cannot submit evidence", async () => {
  for (const [overrides, code] of [
    [
      { findAccountStatus: async () => "suspended" },
      "forbidden",
    ],
    [
      { findApplication: async () => null },
      "not_found",
    ],
    [
      {
        findApplication: async () => ({
          ...application,
          userId: id("2"),
        }),
      },
      "not_found",
    ],
  ] as const) {
    const { deps, records } = setup(overrides);

    assert.deepEqual(
      await submitSellerVerificationEvidence(command, deps),
      { ok: false, code },
    );

    assert.deepEqual(records, []);
  }
});

test("submitted and terminal application states reject evidence mutations", async () => {
  for (const status of [
    "submitted",
    "underReview",
    "approved",
    "rejected",
    "withdrawn",
  ]) {
    const { deps, records } = setup({
      findApplication: async () => ({
        ...application,
        status,
      }),
    });

    assert.deepEqual(
      await submitSellerVerificationEvidence(command, deps),
      { ok: false, code: "conflict" },
    );

    assert.deepEqual(records, []);
  }
});

test("needs-information applications may submit replacement evidence", async () => {
  const { deps } = setup({
    findApplication: async () => ({
      ...application,
      status: "needsInformation",
    }),
  });

  assert.equal(
    (await submitSellerVerificationEvidence(command, deps)).ok,
    true,
  );
});

test("foreign and stale verification subjects fail closed", async () => {
  for (const current of [
    null,
    { ...subject, userId: id("2") },
    { ...subject, applicationVersion: 2 },
    { ...subject, sourceIdentityRevision: 2 },
    { ...subject, subjectRevision: 2 },
    { ...subject, sellerType: "individual" },
  ]) {
    const { deps, records } = setup({
      findLatestSubject: async () => current,
    });

    assert.deepEqual(
      await submitSellerVerificationEvidence(command, deps),
      { ok: false, code: "subject_stale" },
    );

    assert.deepEqual(records, []);
  }
});

test("asset or market denial prevents policy resolution and writes", async () => {
  const { deps, calls } = setup();

  assert.deepEqual(
    await submitSellerVerificationEvidence(command, {
      ...deps,
      authorizeSubmission: async () => false,
    }),
    { ok: false, code: "authorization_denied" },
  );

  assert.deepEqual(calls, ["connect"]);
});

test("unpublished withdrawn or invalid policy blocks evidence submission", async () => {
  for (const code of [
    "unpublished",
    "withdrawn",
    "approval_invalid",
    "governance_denied",
  ] as const) {
    const { deps, records } = setup({
      resolvePolicy: async () => ({
        ok: false,
        code,
      }),
    });

    assert.deepEqual(
      await submitSellerVerificationEvidence(command, deps),
      { ok: false, code: "policy_unavailable" },
    );

    assert.deepEqual(records, []);
  }
});

test("policy revision and publication expectations cannot override effective policy", async () => {
  for (const changes of [
    { expectedPolicyId: id("2") },
    { expectedPolicyRevision: 2 },
    { expectedPublicationSequence: 2 },
  ]) {
    const { deps, records } = setup();

    assert.deepEqual(
      await submitSellerVerificationEvidence({
        ...command,
        ...changes,
      }, deps),
      { ok: false, code: "conflict" },
    );

    assert.deepEqual(records, []);
  }
});

test("unknown policy requirements cannot receive evidence", async () => {
  const { deps, records } = setup();

  assert.deepEqual(
    await submitSellerVerificationEvidence({
      ...command,
      requirementId: "unknown-requirement",
    }, deps),
    { ok: false, code: "requirement_unavailable" },
  );

  assert.deepEqual(records, []);
});

test("replacement creates a new pending record without inherited acceptance", async () => {
  const { deps, records } = setup({
    findLatestEvidence: async () => earlier,
  });

  const result =
    await submitSellerVerificationEvidence({
      ...command,
      expectedEvidenceRevision: 1,
    }, deps);

  assert.ok(result.ok);
  assert.equal(result.evidenceRevision, 2);
  assert.notEqual(result.evidenceId, earlier.evidenceId);
  assert.equal(result.status, "pending");

  const projection =
    projectSellerVerificationEvidence({
      submission: records[0],
      latestReview: null,
      evaluatedAt,
    });

  assert.ok(projection.ok);
  assert.equal(projection.evidence.status, "pending");
  assert.equal(projection.evidence.reviewRecordId, null);
});

test("stale evidence versions and repeated assets are conflicts", async () => {
  const { deps, records } = setup({
    findLatestEvidence: async () => earlier,
  });

  assert.deepEqual(
    await submitSellerVerificationEvidence(command, deps),
    { ok: false, code: "conflict" },
  );

  assert.deepEqual(
    await submitSellerVerificationEvidence({
      ...command,
      expectedEvidenceRevision: 1,
      assetRecordId: earlier.assetRecordId,
    }, deps),
    { ok: false, code: "conflict" },
  );

  assert.deepEqual(records, []);
});

test("foreign evidence history is rejected rather than reused", async () => {
  for (const previous of [
    { ...earlier, userId: id("2") },
    { ...earlier, subjectRevision: 2 },
    { ...earlier, policyRevision: 2 },
    { ...earlier, requirementId: "different-requirement" },
  ]) {
    const { deps, records } = setup({
      findLatestEvidence: async () => previous,
    });

    assert.deepEqual(
      await submitSellerVerificationEvidence({
        ...command,
        expectedEvidenceRevision: 1,
      }, deps),
      { ok: false, code: "unavailable" },
    );

    assert.deepEqual(records, []);
  }
});

test("stale parent tokens and competing application changes prevent writes", async () => {
  const stale = setup();

  assert.deepEqual(
    await submitSellerVerificationEvidence({
      ...command,
      expectedUpdatedAt: "2026-11-30T00:00:00.000Z",
    }, stale.deps),
    { ok: false, code: "conflict" },
  );

  const competing = setup({
    advanceApplication: async () => false,
  });

  assert.deepEqual(
    await submitSellerVerificationEvidence(
      command, competing.deps,
    ),
    { ok: false, code: "conflict" },
  );

  assert.deepEqual(stale.records, []);
  assert.deepEqual(competing.records, []);
});

test("uniqueness and audit failures cannot return successful mutations", async () => {
  const duplicate = setup({
    appendEvidence: async () => {
      throw { code: 11000 };
    },
  });

  assert.deepEqual(
    await submitSellerVerificationEvidence(
      command, duplicate.deps,
    ),
    { ok: false, code: "conflict" },
  );

  const failing = setup({
    appendAudit: async () => {
      throw new Error("Private audit failure");
    },
  });

  assert.deepEqual(
    await submitSellerVerificationEvidence(
      command, failing.deps,
    ),
    { ok: false, code: "unavailable" },
  );
});
