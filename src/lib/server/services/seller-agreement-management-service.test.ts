import assert from "node:assert/strict";
import { test } from "node:test";
import type { ClientSession } from "mongoose";

import {
  createSellerAgreementRevision,
  listSellerAgreementRevisions,
  type AgreementManagementRepository,
} from "./seller-agreement-management-service";

import type {
  SellerAgreementRevisionRecord,
} from "../auth/seller-agreement-policy";

const id = (value: string) => value.repeat(24);

const adminId = id("a");

const now = "2026-12-04T00:00:00.000Z";
const effectiveFrom = "2026-12-06T00:00:00.000Z";
const validUntil = "2026-12-05T00:00:00.000Z";

const scope = {
  marketId: "test-market",
  sellerType: "business" as const,
};

const command = {
  ...scope,
  expectedVersion: 0,
  language: "en-IN",
  agreementContentId: id("b"),
  feeTermsContentId: id("c"),
  effectiveFrom,
  changeReason: "Synthetic agreement creation",
};

const authorization = {
  agreementContentId: command.agreementContentId,
  feeTermsContentId: command.feeTermsContentId,
  agreementDigest: "a".repeat(64),
  feeTermsDigest: "b".repeat(64),
  validUntil,
};

const previous: SellerAgreementRevisionRecord = {
  ...scope,
  agreementRevisionId: id("d"),
  agreementVersion: 1,
  language: command.language,

  agreementContentId:
    command.agreementContentId,

  feeTermsContentId:
    command.feeTermsContentId,

  agreementDigest:
    authorization.agreementDigest,

  feeTermsDigest:
    authorization.feeTermsDigest,

  authorUserId: adminId,

  recordedAt:
    "2026-12-01T00:00:00.000Z",

  effectiveFrom:
    "2026-12-02T00:00:00.000Z",
};

const newer = {
  ...previous,
  agreementRevisionId: id("e"),
  agreementVersion: 2,
};

const publication = {
  ...scope,
  publicationId: id("f"),
  agreementRevisionId:
    previous.agreementRevisionId,
  agreementVersion: 1,
  publicationSequence: 1,
  action: "publish",
  actorUserId: id("1"),
  governanceDecisionId: id("2"),
  recordedAt: now,
};

function setup(
  overrides: Partial<AgreementManagementRepository> = {},
) {
  const session = {} as ClientSession;
  const calls: string[] = [];
  const records: SellerAgreementRevisionRecord[] = [];

  const repository: AgreementManagementRepository = {
    connect: async () => {
      calls.push("connect");
    },

    async runTransaction<T>(
      work: (active: ClientSession) => Promise<T>,
    ) {
      return work(session);
    },

    findAccountStatus: async () => "active",

    listActiveGrants: async () => [{
      userId: adminId,
      role: "admin",
      status: "active",
      scopeId: null,
    }],

    listRevisions: async (
      requested,
      _beforeVersion,
      limit,
      active,
    ) => {
      assert.deepEqual(requested, scope);
      assert.equal(active, session);
      assert.ok(limit <= 51);
      calls.push("history");
      return [];
    },

    findLatestPublication: async () => null,

    findCandidate: async () => previous,

    appendRevision: async (record, active) => {
      assert.equal(active, session);
      records.push(record);
      calls.push("revision");
    },

    appendRevisionAudit: async (
      record,
      reason,
      requestId,
      active,
    ) => {
      assert.equal(active, session);
      assert.equal(record, records[0]);
      assert.equal(reason, command.changeReason);
      assert.ok(requestId);
      calls.push("audit");
    },

    ...overrides,
  };

  const deps = {
    repository,
    resolveUserId: async () => adminId,
    now: () => new Date(now),

    // Synthetic test-only authorization.
    authorizeContent: async (
      context: unknown,
      active: ClientSession,
    ) => {
      assert.equal(active, session);
      assert.ok(Object.isFrozen(context));
      calls.push("authorization");
      return authorization;
    },
  };

  return { deps, calls, records };
}

test("candidate creation requires trusted content authorization", async () => {
  const { deps, calls } = setup();

  assert.deepEqual(
    await createSellerAgreementRevision(command, {
      ...deps,
      authorizeContent: undefined,
    }),
    { ok: false, code: "authorization_required" },
  );

  assert.deepEqual(calls, []);
});

test("strict candidate commands reject injected authority, hashes and terms", async () => {
  const { deps, calls } = setup();

  for (const changes of [
    { authorUserId: adminId },
    { agreementDigest: "c".repeat(64) },
    { feeTermsDigest: "d".repeat(64) },
    { approved: true },
    { status: "published" },
    { agreementText: "Synthetic terms" },
    { commissionRate: 10 },
    { expectedVersion: -1 },
  ]) {
    assert.deepEqual(
      await createSellerAgreementRevision({
        ...command,
        ...changes,
      }, deps),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(calls, []);
});

test("first candidate derives digests and actor from trusted sources", async () => {
  const { deps, calls, records } = setup();

  const result =
    await createSellerAgreementRevision(
      command, deps,
    );

  assert.ok(result.ok);
  assert.equal(result.status, "candidate");
  assert.equal(result.revision.agreementVersion, 1);
  assert.equal(records[0].authorUserId, adminId);

  assert.equal(
    records[0].agreementDigest,
    authorization.agreementDigest,
  );

  assert.equal(
    records[0].feeTermsDigest,
    authorization.feeTermsDigest,
  );

  assert.deepEqual(calls, [
    "connect",
    "history",
    "authorization",
    "revision",
    "audit",
  ]);

  assert.equal(
    "agreementContentId" in result.revision,
    false,
  );

  assert.equal(
    "authorUserId" in result.revision,
    false,
  );
});

test("existing scope advances the exact latest version", async () => {
  const { deps, records } = setup({
    listRevisions: async () => [previous],
  });

  assert.deepEqual(
    await createSellerAgreementRevision(
      command, deps,
    ),
    { ok: false, code: "conflict" },
  );

  const result =
    await createSellerAgreementRevision({
      ...command,
      expectedVersion: 1,
    }, deps);

  assert.ok(result.ok);
  assert.equal(result.revision.agreementVersion, 2);
  assert.equal(records.length, 1);

  assert.notEqual(
    records[0].agreementRevisionId,
    previous.agreementRevisionId,
  );
});

test("inactive and non-platform administrators cannot create or list revisions", async () => {
  const cases:
    Partial<AgreementManagementRepository>[] = [
      {
        findAccountStatus: async () => "suspended",
      },
      {
        listActiveGrants: async () => [],
      },
      {
        listActiveGrants: async () => [{
          userId: adminId,
          role: "support",
          status: "active",
          scopeId: null,
        }],
      },
      {
        listActiveGrants: async () => [{
          userId: adminId,
          role: "admin",
          status: "revoked",
          scopeId: null,
        }],
      },
      {
        listActiveGrants: async () => [{
          userId: adminId,
          role: "admin",
          status: "active",
          scopeId: id("3"),
        }],
      },
    ];

  for (const overrides of cases) {
    const { deps, records } = setup(overrides);

    assert.deepEqual(
      await createSellerAgreementRevision(
        command, deps,
      ),
      { ok: false, code: "forbidden" },
    );

    assert.deepEqual(
      await listSellerAgreementRevisions(
        scope, deps,
      ),
      { ok: false, code: "forbidden" },
    );

    assert.deepEqual(records, []);
  }
});

test("unauthenticated callers cannot access agreement management", async () => {
  const { deps, calls } = setup();

  const anonymous = {
    ...deps,
    resolveUserId: async () => null,
  };

  assert.deepEqual(
    await createSellerAgreementRevision(
      command, anonymous,
    ),
    { ok: false, code: "unauthenticated" },
  );

  assert.deepEqual(
    await listSellerAgreementRevisions(
      scope, anonymous,
    ),
    { ok: false, code: "unauthenticated" },
  );

  assert.deepEqual(calls, []);
});

test("candidate creation cannot silently backdate terms", async () => {
  const { deps, records } = setup();

  assert.deepEqual(
    await createSellerAgreementRevision({
      ...command,

      effectiveFrom:
        "2026-12-01T00:00:00.000Z",
    }, deps),
    { ok: false, code: "invalid" },
  );

  assert.deepEqual(records, []);
});

test("malformed, mismatched and expired content attestations fail closed", async () => {
  for (const value of [
    false,
    true,
    null,
    {
      ...authorization,
      agreementContentId: id("3"),
    },
    {
      ...authorization,
      feeTermsContentId: id("3"),
    },
    {
      ...authorization,
      agreementDigest: "invalid",
    },
    {
      ...authorization,
      validUntil: now,
    },
  ]) {
    const { deps, records } = setup();

    assert.deepEqual(
      await createSellerAgreementRevision(command, {
        ...deps,
        authorizeContent: async () => value,
      }),
      { ok: false, code: "authorization_denied" },
    );

    assert.deepEqual(records, []);
  }
});

test("authorization expiration during creation prevents writes", async () => {
  const { deps, records } = setup();

  const times = [
    new Date(now),
    new Date(validUntil),
  ];

  assert.deepEqual(
    await createSellerAgreementRevision(command, {
      ...deps,
      now: () =>
        times.shift() ?? new Date(validUntil),
    }),
    { ok: false, code: "authorization_denied" },
  );

  assert.deepEqual(records, []);
});

test("invalid latest revision history cannot allocate a new version", async () => {
  for (const rows of [
    [{ ...previous, marketId: "foreign-market" }],
    [{ ...previous, agreementVersion: 0 }],
    [{
      ...previous,
      recordedAt: "2027-01-01T00:00:00.000Z",
    }],
    [newer, previous],
  ]) {
    const { deps, records } = setup({
      listRevisions: async () => rows,
    });

    assert.deepEqual(
      await createSellerAgreementRevision({
        ...command,
        expectedVersion: 1,
      }, deps),
      { ok: false, code: "unavailable" },
    );

    assert.deepEqual(records, []);
  }
});

test("admin history returns bounded metadata and a descending cursor", async () => {
  const { deps } = setup({
    listRevisions: async (
      requested,
      beforeVersion,
      limit,
    ) => {
      assert.deepEqual(requested, scope);
      assert.equal(beforeVersion, undefined);
      assert.equal(limit, 2);
      return [newer, previous];
    },

    findLatestPublication:
      async () => publication,
  });

  const result =
    await listSellerAgreementRevisions({
      ...scope,
      limit: 1,
    }, deps);

  assert.ok(result.ok);
  assert.equal(result.revisions.length, 1);
  assert.equal(result.revisions[0].agreementVersion, 2);
  assert.equal(result.nextBeforeVersion, 2);

  assert.deepEqual(
    result.latestPublication,
    {
      agreementRevisionId:
        previous.agreementRevisionId,

      agreementVersion: 1,
      publicationSequence: 1,
      action: "publish",
      recordedAt: now,
    },
  );

  const serialized = JSON.stringify(result);

  // Check complete serialized values, not substrings
  // of permitted SHA-256 fingerprints.
  for (const privateValue of [
    previous.agreementContentId,
    previous.feeTermsContentId,
    previous.authorUserId,
    publication.governanceDecisionId,
    publication.actorUserId,
  ]) {
    assert.equal(
      serialized.includes(
        JSON.stringify(privateValue),
      ),
      false,
    );
  }

  // Exact field allowlists prevent accidental exposure
  // even when fixture values overlap permitted digests.
  assert.deepEqual(
    Object.keys(result.revisions[0]).sort(),
    [
      "agreementRevisionId",
      "agreementVersion",
      "marketId",
      "sellerType",
      "language",
      "agreementDigest",
      "feeTermsDigest",
      "effectiveFrom",
      "recordedAt",
    ].sort(),
  );

  assert.deepEqual(
    Object.keys(result).sort(),
    [
      "ok",
      "revisions",
      "nextBeforeVersion",
      "latestPublication",
    ].sort(),
  );

  assert.equal("effective" in result, false);
});

test("cursor continuation and empty pages return safe results", async () => {
  const { deps } = setup({
    listRevisions: async (
      _scope,
      beforeVersion,
      limit,
    ) => {
      assert.equal(beforeVersion, 2);
      assert.equal(limit, 21);
      return [previous];
    },
  });

  const result =
    await listSellerAgreementRevisions({
      ...scope,
      beforeVersion: 2,
    }, deps);

  assert.ok(result.ok);
  assert.equal(result.revisions[0].agreementVersion, 1);
  assert.equal(result.nextBeforeVersion, null);
  assert.equal(result.latestPublication, null);

  const empty = setup();

  assert.deepEqual(
    await listSellerAgreementRevisions(
      scope, empty.deps,
    ),
    {
      ok: true,
      revisions: [],
      nextBeforeVersion: null,
      latestPublication: null,
    },
  );
});

test("history rejects invalid inputs and unbounded pages", async () => {
  const { deps, calls } = setup();

  for (const changes of [
    { limit: 0 },
    { limit: 51 },
    { beforeVersion: 0 },
    { beforeVersion: 1.5 },
    { role: "admin" },
    { marketId: "../foreign" },
  ]) {
    assert.deepEqual(
      await listSellerAgreementRevisions({
        ...scope,
        ...changes,
      }, deps),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(calls, []);
});

test("duplicate, unordered and foreign history rows are rejected", async () => {
  for (const rows of [
    [previous, newer],
    [newer, newer],
    [{
      ...previous,
      marketId: "foreign-market",
    }],
    [{
      ...newer,
      agreementVersion: 3,
    }, newer, previous],
  ]) {
    const { deps } = setup({
      listRevisions: async () => rows,
    });

    assert.deepEqual(
      await listSellerAgreementRevisions({
        ...scope,
        limit: 1,
      }, deps),
      { ok: false, code: "unavailable" },
    );
  }

  const wrongCursor = setup({
    listRevisions: async () => [newer],
  });

  assert.deepEqual(
    await listSellerAgreementRevisions({
      ...scope,
      beforeVersion: 2,
    }, wrongCursor.deps),
    { ok: false, code: "unavailable" },
  );
});

test("withdrawal is retained as metadata without claiming current effectiveness", async () => {
  const { deps } = setup({
    listRevisions: async () => [newer, previous],

    findLatestPublication: async () => ({
      ...publication,
      action: "withdraw",
      publicationSequence: 2,
    }),
  });

  const result =
    await listSellerAgreementRevisions(
      scope, deps,
    );

  assert.ok(result.ok);
  assert.equal(result.revisions.length, 2);
  assert.equal(
    result.latestPublication?.action,
    "withdraw",
  );

  assert.equal(
    result.latestPublication?.agreementVersion,
    1,
  );
});

test("inconsistent publication linkage fails closed", async () => {
  const { deps } = setup({
    findLatestPublication:
      async () => publication,

    findCandidate:
      async () => newer,
  });

  assert.deepEqual(
    await listSellerAgreementRevisions(
      scope, deps,
    ),
    { ok: false, code: "unavailable" },
  );
});

test("duplicate version and audit failure cannot return successful creation", async () => {
  const duplicate = setup({
    appendRevision: async () => {
      throw { code: 11000 };
    },
  });

  assert.deepEqual(
    await createSellerAgreementRevision(
      command, duplicate.deps,
    ),
    { ok: false, code: "conflict" },
  );

  const failing = setup({
    appendRevisionAudit: async () => {
      throw new Error("Private audit failure");
    },
  });

  assert.deepEqual(
    await createSellerAgreementRevision(
      command, failing.deps,
    ),
    { ok: false, code: "unavailable" },
  );
});
