import assert from "node:assert/strict";
import { test } from "node:test";
import type { ClientSession } from "mongoose";

import {
  resolveEffectiveSellerVerificationPolicy,
  type EffectivePolicyRepository,
} from "./seller-verification-effective-policy";

const id = (character: string) =>
  character.repeat(24);

const now = "2026-12-01T00:00:00.000Z";

const input = {
  marketId: "test-market",
  sellerType: "business",
};

const scope = {
  ...input,
  policyId: id("a"),
};

const policy = {
  ...scope,
  policyRevision: 1,
  requirements: [{
    requirementId: "test-evidence",
    requiresExpiry: true,
    maxAgeDays: 30,
  }],
};

const candidate = {
  revisionId: id("b"),
  policy,
  authorUserId: id("c"),
  createdAt: "2026-11-25T00:00:00.000Z",
};

const approval = {
  ...scope,
  approvalRecordId: id("d"),
  policyRevision: 1,
  revisionId: candidate.revisionId,
  approvedBy: id("e"),
  governanceDecisionId: id("f"),
  approvedAt: "2026-11-28T00:00:00.000Z",
  expiresAt: "2027-01-01T00:00:00.000Z",
};

const publication = {
  ...scope,
  revisionId: candidate.revisionId,
  policyRevision: 1,
  publicationSequence: 3,
  action: "publish",
  actorUserId: id("1"),
  approvalRecordId:
    approval.approvalRecordId,
  recordedAt: "2026-11-30T00:00:00.000Z",
};

function setup(
  overrides: Partial<
    EffectivePolicyRepository
  > = {},
) {
  const calls: string[] = [];
  const session = {} as ClientSession;

  const repository: EffectivePolicyRepository = {
    connect: async () => {
      calls.push("connect");
    },

    async runTransaction<T>(
      work: (session: ClientSession) => Promise<T>,
    ): Promise<T> {
      calls.push("transaction");
      return work(session);
    },

    findIdentity: async (market, type, active) => {
      assert.equal(active, session);
      assert.equal(market, input.marketId);
      assert.equal(type, input.sellerType);
      calls.push("identity");
      return scope;
    },

    findLatestPublication: async (policyId, active) => {
      assert.equal(active, session);
      assert.equal(policyId, scope.policyId);
      calls.push("publication");
      return publication;
    },

    findCandidate: async (revisionId, active) => {
      assert.equal(active, session);
      assert.equal(revisionId, candidate.revisionId);
      calls.push("candidate");
      return candidate;
    },

    findApproval: async (approvalId, active) => {
      assert.equal(active, session);
      assert.equal(approvalId, approval.approvalRecordId);
      calls.push("approval");
      return approval;
    },

    findRevocation: async (approvalId, active) => {
      assert.equal(active, session);
      assert.equal(approvalId, approval.approvalRecordId);
      calls.push("revocation");
      return null;
    },

    ...overrides,
  };

  return {
    calls,
    deps: {
      repository,
      now: () => new Date(now),

      // Synthetic test-only governance validation.
      validateGovernance: async (
        _evidence: unknown,
        active: ClientSession,
      ) => {
        assert.equal(active, session);
        calls.push("governance");
        return true;
      },
    },
  };
}

test("effective resolution is disabled without trusted governance validation", async () => {
  const { deps, calls } = setup();

  assert.deepEqual(
    await resolveEffectiveSellerVerificationPolicy(
      input,
      {
        ...deps,
        validateGovernance: undefined,
      },
    ),
    {
      ok: false,
      code: "governance_required",
    },
  );

  assert.deepEqual(calls, []);
});

test("resolution returns only the exact approved published revision", async () => {
  const { deps, calls } = setup();

  assert.deepEqual(
    await resolveEffectiveSellerVerificationPolicy(
      input, deps,
    ),
    {
      ok: true,
      policy,
      revisionId: candidate.revisionId,
      publicationSequence: 3,
      evaluatedAt: now,
    },
  );

  assert.deepEqual(calls, [
    "connect",
    "transaction",
    "identity",
    "publication",
    "candidate",
    "approval",
    "revocation",
    "governance",
  ]);
});

test("strict scope rejects injected authority or policy selection", async () => {
  const { deps, calls } = setup();

  for (const changes of [
    { marketId: "../invalid" },
    { sellerType: "unknown" },
    { policyRevision: 2 },
    { approvalRecordId: id("2") },
    { governanceApproved: true },
  ]) {
    assert.deepEqual(
      await resolveEffectiveSellerVerificationPolicy(
        { ...input, ...changes },
        deps,
      ),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(calls, []);
});

test("missing identity or publication cannot select a candidate", async () => {
  for (const overrides of [
    { findIdentity: async () => null },
    { findLatestPublication: async () => null },
  ]) {
    const { deps, calls } = setup(overrides);

    assert.deepEqual(
      await resolveEffectiveSellerVerificationPolicy(
        input, deps,
      ),
      { ok: false, code: "unpublished" },
    );

    assert.equal(
      calls.includes("candidate"),
      false,
    );

    assert.equal(
      calls.includes("governance"),
      false,
    );
  }
});

test("withdrawal never falls back to previous publication", async () => {
  const { deps, calls } = setup({
    findLatestPublication: async () => ({
      ...publication,
      action: "withdraw",
      approvalRecordId: null,
    }),
  });

  assert.deepEqual(
    await resolveEffectiveSellerVerificationPolicy(
      input, deps,
    ),
    { ok: false, code: "withdrawn" },
  );

  assert.equal(calls.includes("candidate"), false);
});

test("foreign or future publication records fail closed", async () => {
  for (const changes of [
    { policyId: id("2") },
    { marketId: "foreign-market" },
    { sellerType: "individual" },
    { recordedAt: "2026-12-02T00:00:00.000Z" },
  ]) {
    const { deps } = setup({
      findLatestPublication: async () => ({
        ...publication,
        ...changes,
      }),
    });

    assert.deepEqual(
      await resolveEffectiveSellerVerificationPolicy(
        input, deps,
      ),
      { ok: false, code: "unavailable" },
    );
  }
});

test("missing and mismatched candidate records cannot be selected", async () => {
  for (const rawCandidate of [
    null,
    {
      ...candidate,
      revisionId: id("2"),
    },
    {
      ...candidate,
      policy: {
        ...policy,
        policyRevision: 2,
      },
    },
  ]) {
    const { deps, calls } = setup({
      findCandidate: async () => rawCandidate,
    });

    assert.deepEqual(
      await resolveEffectiveSellerVerificationPolicy(
        input, deps,
      ),
      { ok: false, code: "approval_invalid" },
    );

    assert.equal(
      calls.includes("governance"),
      false,
    );
  }
});

test("missing, expired, foreign and revoked approval blocks resolution", async () => {
  for (const overrides of [
    {
      findApproval: async () => null,
    },
    {
      findApproval: async () => ({
        ...approval,
        expiresAt: now,
      }),
    },
    {
      findApproval: async () => ({
        ...approval,
        revisionId: id("2"),
      }),
    },
    {
      findRevocation: async () => ({
        approvalRecordId:
          approval.approvalRecordId,
        revokedBy: id("3"),
        recordedAt: now,
        reasonCode: "approvalWithdrawn",
      }),
    },
  ]) {
    const { deps, calls } = setup(overrides);

    assert.deepEqual(
      await resolveEffectiveSellerVerificationPolicy(
        input, deps,
      ),
      { ok: false, code: "approval_invalid" },
    );

    assert.equal(
      calls.includes("governance"),
      false,
    );
  }
});

test("a denied governance decision blocks valid structural evidence", async () => {
  const { deps } = setup();

  assert.deepEqual(
    await resolveEffectiveSellerVerificationPolicy(
      input,
      {
        ...deps,
        validateGovernance: async () => false,
      },
    ),
    {
      ok: false,
      code: "governance_denied",
    },
  );
});

test("approval expiring during governance validation is denied", async () => {
  const { deps } = setup();

  let checked = false;

  assert.deepEqual(
    await resolveEffectiveSellerVerificationPolicy(
      input,
      {
        ...deps,
        now: () => new Date(
          checked ? approval.expiresAt : now,
        ),
        validateGovernance: async () => {
          checked = true;
          return true;
        },
      },
    ),
    { ok: false, code: "approval_invalid" },
  );
});

test("database and governance failures return safe errors", async () => {
  const normal = setup();

  const failed = setup({
    findApproval: async () => {
      throw new Error("Private database failure");
    },
  });

  for (const deps of [
    failed.deps,
    {
      ...normal.deps,
      validateGovernance: async () => {
        throw new Error("Private governance failure");
      },
    },
  ]) {
    assert.deepEqual(
      await resolveEffectiveSellerVerificationPolicy(
        input, deps,
      ),
      { ok: false, code: "unavailable" },
    );
  }
});
