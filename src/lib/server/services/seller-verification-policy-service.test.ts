import assert from "node:assert/strict";
import { test } from "node:test";

import type { ClientSession } from "mongoose";

import {
  appendSellerVerificationPolicyRevision,
  type PolicyManagementRepository,
} from "./seller-verification-policy-service";

const userId = "a".repeat(24);
const policyId = "b".repeat(24);
const revisionId = "c".repeat(24);

const input = {
  marketId: "test-market",
  sellerType: "business",
  expectedRevision: 0,
  changeReason: "Synthetic candidate policy",
  requirements: [{
    requirementId: "test-evidence",
    requiresExpiry: true,
    maxAgeDays: 30,
  }],
};

const identity = {
  policyId,
  marketId: input.marketId,
  sellerType: input.sellerType,
};

const latest = {
  ...identity,
  policyRevision: 1,
  requirements: input.requirements,
};

function setup(
  overrides: Partial<PolicyManagementRepository> = {},
) {
  let identities = 0;
  let revisions = 0;
  let audits = 0;

  const repository: PolicyManagementRepository = {
    connect: async () => {},

    async runTransaction<T>(
      work: (session: ClientSession) => Promise<T>,
    ): Promise<T> {
      return await work({} as ClientSession);
    },

    findAccountStatus: async () => "active",

    listActiveGrants: async () => [{
      userId,
      role: "admin",
      status: "active",
      scopeId: null,
    }],

    findIdentity: async () => null,

    createIdentity: async value => {
      assert.equal(value.userId, userId);
      identities++;
      return identity;
    },

    findLatestRevision: async () => latest,

    appendRevision: async value => {
      assert.equal(value.userId, userId);
      assert.equal(value.policyId, policyId);
      assert.equal(value.marketId, input.marketId);
      assert.equal(value.changeReason, input.changeReason);
      revisions++;
      return revisionId;
    },

    appendAudit: async value => {
      assert.equal(value.userId, userId);
      assert.equal(value.policyId, policyId);
      assert.equal(value.revisionId, revisionId);
      assert.ok(value.requestId);
      audits++;
    },

    ...overrides,
  };

  return {
    dependencies: {
      repository,
      resolveUserId: async () => userId,
    },

    counts: () => ({
      identities,
      revisions,
      audits,
    }),
  };
}

test("authorized administrator creates an unpublished candidate", async () => {
  const { dependencies, counts } = setup();

  assert.deepEqual(
    await appendSellerVerificationPolicyRevision(
      input,
      dependencies,
    ),
    {
      ok: true,
      policyId,
      revisionId,
      policyRevision: 1,
      status: "candidate",
    },
  );

  assert.deepEqual(counts(), {
    identities: 1,
    revisions: 1,
    audits: 1,
  });
});

test("existing policies append the next consecutive revision", async () => {
  const { dependencies, counts } = setup({
    findIdentity: async () => identity,

    appendRevision: async value => {
      assert.equal(value.policyRevision, 2);
      assert.equal(value.policyId, policyId);
      return revisionId;
    },
  });

  assert.deepEqual(
    await appendSellerVerificationPolicyRevision({
      ...input,
      expectedRevision: 1,
    }, dependencies),
    {
      ok: true,
      policyId,
      revisionId,
      policyRevision: 2,
      status: "candidate",
    },
  );

  assert.equal(counts().identities, 0);
  assert.equal(counts().audits, 1);
});

test("invalid inputs cannot inject authority or publication", async () => {
  const { dependencies, counts } = setup();

  for (const invalid of [
    null,
    { ...input, published: true },
    { ...input, userId },
    { ...input, policyId },
    { ...input, role: "admin" },
    { ...input, expectedRevision: -1 },
    { ...input, expectedRevision: 1.5 },
    { ...input, requirements: [] },
    { ...input, changeReason: "short" },
    {
      ...input,
      requirements: [
        input.requirements[0],
        input.requirements[0],
      ],
    },
  ]) {
    assert.deepEqual(
      await appendSellerVerificationPolicyRevision(
        invalid,
        dependencies,
      ),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(counts(), {
    identities: 0,
    revisions: 0,
    audits: 0,
  });
});

test("unauthenticated and unauthorized accounts cannot write", async () => {
  const normal = setup();

  assert.deepEqual(
    await appendSellerVerificationPolicyRevision(
      input,
      {
        ...normal.dependencies,
        resolveUserId: async () => null,
      },
    ),
    { ok: false, code: "unauthenticated" },
  );

  const denied = [
    setup({
      findAccountStatus: async () => "suspended",
    }),
    setup({
      listActiveGrants: async () => [],
    }),
    setup({
      listActiveGrants: async () => [{
        userId,
        role: "support",
        status: "active",
        scopeId: null,
      }],
    }),
    setup({
      listActiveGrants: async () => [{
        userId,
        role: "admin",
        status: "revoked",
        scopeId: null,
      }],
    }),
    setup({
      listActiveGrants: async () => [{
        userId,
        role: "admin",
        status: "active",
        scopeId: policyId,
      }],
    }),
  ];

  for (const item of denied) {
    assert.deepEqual(
      await appendSellerVerificationPolicyRevision(
        input,
        item.dependencies,
      ),
      { ok: false, code: "forbidden" },
    );

    assert.deepEqual(item.counts(), {
      identities: 0,
      revisions: 0,
      audits: 0,
    });
  }
});

test("duplicate creation and stale revisions are rejected", async () => {
  const existing = setup({
    findIdentity: async () => identity,
  });

  for (const expectedRevision of [0, 2, 3]) {
    assert.deepEqual(
      await appendSellerVerificationPolicyRevision({
        ...input,
        expectedRevision,
      }, existing.dependencies),
      { ok: false, code: "conflict" },
    );
  }

  const missing = setup();

  assert.deepEqual(
    await appendSellerVerificationPolicyRevision({
      ...input,
      expectedRevision: 1,
    }, missing.dependencies),
    { ok: false, code: "conflict" },
  );

  assert.equal(existing.counts().revisions, 0);
  assert.equal(missing.counts().identities, 0);
});

test("inconsistent identity and revision records fail closed", async () => {
  for (const overrides of [
    {
      findIdentity: async () => ({
        ...identity,
        marketId: "foreign-market",
      }),
    },
    {
      findIdentity: async () => identity,
      findLatestRevision: async () => ({
        ...latest,
        policyId: "d".repeat(24),
      }),
    },
    {
      findIdentity: async () => identity,
      findLatestRevision: async () => null,
    },
  ]) {
    const { dependencies, counts } = setup(overrides);

    assert.deepEqual(
      await appendSellerVerificationPolicyRevision({
        ...input,
        expectedRevision: 1,
      }, dependencies),
      { ok: false, code: "unavailable" },
    );

    assert.equal(counts().revisions, 0);
    assert.equal(counts().audits, 0);
  }
});

test("database uniqueness conflicts are returned safely", async () => {
  const { dependencies, counts } = setup({
    appendRevision: async () => {
      throw { code: 11000 };
    },
  });

  assert.deepEqual(
    await appendSellerVerificationPolicyRevision(
      input,
      dependencies,
    ),
    { ok: false, code: "conflict" },
  );

  assert.equal(counts().audits, 0);
});

test("audit and database failures never return successful mutations", async () => {
  for (const overrides of [
    {
      appendAudit: async () => {
        throw new Error("Private audit failure");
      },
    },
    {
      connect: async () => {
        throw new Error("Private storage failure");
      },
    },
  ]) {
    const { dependencies } = setup(overrides);

    assert.deepEqual(
      await appendSellerVerificationPolicyRevision(
        input,
        dependencies,
      ),
      { ok: false, code: "unavailable" },
    );
  }
});
