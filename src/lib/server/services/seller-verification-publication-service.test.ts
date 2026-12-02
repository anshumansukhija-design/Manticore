import assert from "node:assert/strict";
import { test } from "node:test";
import type { ClientSession } from "mongoose";

import {
  changeSellerVerificationPublication,
  type PublicationRepository,
} from "./seller-verification-publication-service";

const actor = "a".repeat(24);
const policyId = "b".repeat(24);
const revisionId = "c".repeat(24);
const approvalRecordId = "d".repeat(24);
const publicationId = "e".repeat(24);
const now = "2026-12-01T00:00:00.000Z";

const scope = {
  policyId,
  marketId: "test-market",
  sellerType: "business",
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
  revisionId,
  policy,
  authorUserId: "1".repeat(24),
  createdAt: "2026-11-25T00:00:00.000Z",
};

const approval = {
  ...scope,
  revisionId,
  approvalRecordId,
  policyRevision: 1,
  approvedBy: "2".repeat(24),
  governanceDecisionId: "3".repeat(24),
  approvedAt: "2026-11-28T00:00:00.000Z",
  expiresAt: "2027-01-01T00:00:00.000Z",
};

const latest = {
  ...scope,
  policyRevision: 1,
  revisionId,
  approvalRecordId,
  publicationSequence: 1,
  action: "publish",
  actorUserId: actor,
  recordedAt: "2026-11-30T00:00:00.000Z",
};

const publish = {
  marketId: scope.marketId,
  sellerType: scope.sellerType,
  expectedSequence: 0,
  action: "publish",
  revisionId,
  approvalRecordId,
  reason: "Synthetic publication test",
};

const withdraw = {
  marketId: scope.marketId,
  sellerType: scope.sellerType,
  expectedSequence: 1,
  action: "withdraw",
  reason: "Synthetic withdrawal test",
};

function setup(
  overrides: Partial<PublicationRepository> = {},
) {
  const calls: string[] = [];

  const repository: PublicationRepository = {
    connect: async () => {
      calls.push("connect");
    },

    async runTransaction<T>(
      work: (session: ClientSession) => Promise<T>,
    ): Promise<T> {
      return work({} as ClientSession);
    },

    findAccountStatus: async () => "active",

    listActiveGrants: async () => [{
      userId: actor,
      role: "admin",
      status: "active",
      scopeId: null,
    }],

    findIdentity: async () => scope,
    findLatestPublication: async () => null,
    findCandidate: async () => candidate,
    findApproval: async () => approval,
    findRevocation: async () => null,

    appendPublication: async record => {
      calls.push("publication");
      assert.equal(record.actorUserId, actor);
      return publicationId;
    },

    appendAudit: async value => {
      calls.push("audit");
      assert.equal(value.publicationId, publicationId);
      assert.ok(value.requestId);
    },

    ...overrides,
  };

  return {
    calls,
    deps: {
      repository,
      resolveUserId: async () => actor,
      now: () => new Date(now),

      // Synthetic test-only authorization adapter.
      authorizeInTransaction: async () => {
        calls.push("authorization");
        return true;
      },
    },
  };
}

test("publication is disabled without a trusted authorization adapter", async () => {
  const { deps, calls } = setup();

  assert.deepEqual(
    await changeSellerVerificationPublication(publish, {
      ...deps,
      authorizeInTransaction: undefined,
    }),
    {
      ok: false,
      code: "authorization_required",
    },
  );

  assert.deepEqual(calls, []);
});

test("authorized publication appends exact revision and audit in order", async () => {
  const { deps, calls } = setup();

  assert.deepEqual(
    await changeSellerVerificationPublication(
      publish, deps,
    ),
    {
      ok: true,
      publicationId,
      policyId,
      publicationSequence: 1,
      action: "publish",
    },
  );

  assert.deepEqual(calls, [
    "connect",
    "authorization",
    "publication",
    "audit",
  ]);
});

test("withdrawal appends a new event without changing history", async () => {
  const { deps } = setup({
    findLatestPublication: async () => latest,

    appendPublication: async record => {
      assert.equal(record.action, "withdraw");
      assert.equal(record.revisionId, revisionId);
      assert.equal(record.approvalRecordId, null);
      assert.equal(record.publicationSequence, 2);
      return publicationId;
    },
  });

  const result =
    await changeSellerVerificationPublication(
      withdraw, deps,
    );

  assert.ok(result.ok);
  assert.equal(result.publicationSequence, 2);
  assert.equal(latest.action, "publish");
});

test("client-provided authorization and actor fields are rejected", async () => {
  const { deps, calls } = setup();

  for (const changes of [
    { approved: true },
    { actorUserId: actor },
    { stepUpVerified: true },
    { expectedSequence: -1 },
  ]) {
    assert.deepEqual(
      await changeSellerVerificationPublication({
        ...publish,
        ...changes,
      }, deps),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(calls, []);
});

test("denied trusted authorization prevents publication writes", async () => {
  const { deps, calls } = setup();

  assert.deepEqual(
    await changeSellerVerificationPublication(publish, {
      ...deps,
      authorizeInTransaction: async () => false,
    }),
    { ok: false, code: "forbidden" },
  );

  assert.deepEqual(calls, ["connect"]);
});

test("inactive and non-admin actors cannot publish", async () => {
  for (const overrides of [
    {
      findAccountStatus: async () => "suspended",
    },
    {
      listActiveGrants: async () => [],
    },
  ]) {
    const { deps, calls } = setup(overrides);

    assert.deepEqual(
      await changeSellerVerificationPublication(
        publish, deps,
      ),
      { ok: false, code: "forbidden" },
    );

    assert.deepEqual(calls, ["connect"]);
  }
});

test("missing, foreign, expired or revoked approval blocks publication", async () => {
  for (const overrides of [
    {
      findApproval: async () => null,
    },
    {
      findApproval: async () => ({
        ...approval,
        revisionId: "4".repeat(24),
      }),
    },
    {
      findApproval: async () => ({
        ...approval,
        expiresAt: now,
      }),
    },
    {
      findRevocation: async () => ({
        approvalRecordId,
        revokedBy: actor,
        recordedAt: now,
        reasonCode: "approvalWithdrawn",
      }),
    },
  ]) {
    const { deps, calls } = setup(overrides);

    assert.deepEqual(
      await changeSellerVerificationPublication(
        publish, deps,
      ),
      { ok: false, code: "approval_invalid" },
    );

    assert.deepEqual(calls, ["connect"]);
  }
});

test("stale publication sequence and repeated publication are conflicts", async () => {
  const { deps, calls } = setup({
    findLatestPublication: async () => latest,
  });

  for (const expectedSequence of [0, 1]) {
    assert.deepEqual(
      await changeSellerVerificationPublication({
        ...publish,
        expectedSequence,
      }, deps),
      { ok: false, code: "conflict" },
    );
  }

  assert.deepEqual(calls, ["connect", "connect"]);
});

test("withdrawal of an unpublished policy is rejected", async () => {
  const { deps } = setup();

  assert.deepEqual(
    await changeSellerVerificationPublication({
      ...withdraw,
      expectedSequence: 0,
    }, deps),
    { ok: false, code: "conflict" },
  );
});

test("concurrent duplicate sequence errors are safe conflicts", async () => {
  const { deps } = setup({
    appendPublication: async () => {
      throw { code: 11000 };
    },
  });

  assert.deepEqual(
    await changeSellerVerificationPublication(
      publish, deps,
    ),
    { ok: false, code: "conflict" },
  );
});

test("audit failure cannot be reported as successful publication", async () => {
  const { deps } = setup({
    appendAudit: async () => {
      throw new Error("Private audit failure");
    },
  });

  assert.deepEqual(
    await changeSellerVerificationPublication(
      publish, deps,
    ),
    { ok: false, code: "unavailable" },
  );
});
