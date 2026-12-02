import assert from "node:assert/strict";
import { test } from "node:test";
import type { ClientSession } from "mongoose";

import {
  nextSellerApplicationIdentityRevision,
} from "../auth/seller-application-input";

import {
  ensureSellerVerificationSubject,
  type SubjectRepository,
} from "./seller-verification-subject-service";

const id = (value: string) => value.repeat(24);
const userId = id("a");
const applicationId = id("b");
const subjectId = id("c");

const updatedAt = "2026-12-01T00:00:00.000Z";

const application = {
  applicationId,
  userId,
  applicationVersion: 1,
  identityRevision: 1,
  verificationSubjectRevision: 0,
  sellerType: "business",
  status: "draft",
  updatedAt,
};

const command = {
  applicationId,
  marketId: "test-market",
  expectedSubjectRevision: 0,
  expectedUpdatedAt: updatedAt,
};

const previous = {
  applicationId,
  applicationVersion: 1,
  subjectRevision: 1,
  marketId: command.marketId,
  sellerType: application.sellerType,
  userId,
  createdBy: userId,
  sourceIdentityRevision: 1,
  sourceApplicationUpdatedAt: updatedAt,
};

function setup(
  overrides: Partial<SubjectRepository> = {},
) {
  const calls: string[] = [];
  const session = {} as ClientSession;

  const repository: SubjectRepository = {
    connect: async () => {
      calls.push("connect");
    },

    async runTransaction<T>(
      work: (active: ClientSession) => Promise<T>,
    ): Promise<T> {
      return work(session);
    },

    findAccountStatus: async () => "active",

    findApplication: async (app, owner, active) => {
      assert.equal(app, applicationId);
      assert.equal(owner, userId);
      assert.equal(active, session);
      return application;
    },

    findLatestSubject: async () => null,

    advanceSubjectPointer: async (_, next, active) => {
      assert.equal(active, session);
      assert.ok(next > 0);
      calls.push("pointer");
      return true;
    },

    appendSubject: async (subject, active) => {
      assert.equal(active, session);
      assert.equal(subject.userId, userId);
      assert.equal(subject.createdBy, userId);
      calls.push("subject");
      return subjectId;
    },

    appendAudit: async (target, _, requestId, active) => {
      assert.equal(active, session);
      assert.equal(target, subjectId);
      assert.ok(requestId);
      calls.push("audit");
    },

    ...overrides,
  };

  return {
    calls,
    deps: {
      repository,
      resolveUserId: async () => userId,

      // Synthetic test-only market authorization.
      authorizeMarket: async (
        _input: unknown,
        active: ClientSession,
      ) => {
        assert.equal(active, session);
        calls.push("market");
        return true;
      },
    },
  };
}

test("identity revision changes only for supported material identity changes", () => {
  const current = {
    businessName: "Synthetic Business",
    sellerType: "business" as const,
    identityRevision: 3,
  };

  assert.equal(
    nextSellerApplicationIdentityRevision(current, current),
    3,
  );

  assert.equal(
    nextSellerApplicationIdentityRevision(current, {
      ...current,
      businessName: "Updated Business",
    }),
    4,
  );

  assert.equal(
    nextSellerApplicationIdentityRevision(current, {
      ...current,
      sellerType: "individual",
    }),
    4,
  );

  assert.throws(() =>
    nextSellerApplicationIdentityRevision({
      ...current,
      identityRevision: 0,
    }, current),
  );

  assert.throws(() =>
    nextSellerApplicationIdentityRevision({
      ...current,
      identityRevision: Number.MAX_SAFE_INTEGER,
    }, {
      ...current,
      businessName: "Updated Business",
    }),
  );
});

test("subject creation is blocked without trusted market authorization", async () => {
  const { deps, calls } = setup();

  assert.deepEqual(
    await ensureSellerVerificationSubject(command, {
      ...deps,
      authorizeMarket: undefined,
    }),
    { ok: false, code: "market_authorization_required" },
  );

  assert.deepEqual(calls, []);
});

test("client cannot inject identity revisions or ownership", async () => {
  const { deps, calls } = setup();

  for (const changes of [
    { userId },
    { sellerType: "individual" },
    { sourceIdentityRevision: 1 },
    { approved: true },
    { expectedSubjectRevision: -1 },
  ]) {
    assert.deepEqual(
      await ensureSellerVerificationSubject({
        ...command,
        ...changes,
      }, deps),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(calls, []);
});

test("first subject advances pointer and records audit", async () => {
  const { deps, calls } = setup();

  assert.deepEqual(
    await ensureSellerVerificationSubject(command, deps),
    {
      ok: true,
      disposition: "created",
      subject: {
        applicationId,
        applicationVersion: 1,
        subjectRevision: 1,
        marketId: command.marketId,
        sellerType: "business",
      },
    },
  );

  assert.deepEqual(calls, [
    "connect",
    "market",
    "pointer",
    "subject",
    "audit",
  ]);
});

test("unchanged identity reuses current subject despite workflow timestamp changes", async () => {
  const later = "2026-12-01T01:00:00.000Z";

  const { deps, calls } = setup({
    findApplication: async () => ({
      ...application,
      status: "needsInformation",
      updatedAt: later,
      verificationSubjectRevision: 1,
    }),

    findLatestSubject: async () => previous,
  });

  const result = await ensureSellerVerificationSubject({
    ...command,
    expectedSubjectRevision: 1,
    expectedUpdatedAt: later,
  }, deps);

  assert.ok(result.ok);
  assert.equal(result.disposition, "reused");
  assert.equal(result.subject.subjectRevision, 1);

  assert.deepEqual(calls, ["connect", "market"]);
});

test("material identity changes require a new subject revision", async () => {
  const { deps } = setup({
    findApplication: async () => ({
      ...application,
      identityRevision: 2,
      sellerType: "individual",
      verificationSubjectRevision: 1,
    }),

    findLatestSubject: async () => previous,

    appendSubject: async record => {
      assert.equal(record.sourceIdentityRevision, 2);
      assert.equal(record.subjectRevision, 2);
      assert.equal(record.sellerType, "individual");
      return subjectId;
    },
  });

  const result = await ensureSellerVerificationSubject({
    ...command,
    expectedSubjectRevision: 1,
  }, deps);

  assert.ok(result.ok);
  assert.equal(result.disposition, "created");
  assert.equal(result.subject.subjectRevision, 2);
});

test("authorized market change creates a new subject", async () => {
  const { deps } = setup({
    findApplication: async () => ({
      ...application,
      verificationSubjectRevision: 1,
    }),

    findLatestSubject: async () => previous,
  });

  const result = await ensureSellerVerificationSubject({
    ...command,
    expectedSubjectRevision: 1,
    marketId: "another-test-market",
  }, deps);

  assert.ok(result.ok);
  assert.equal(result.disposition, "created");
  assert.equal(result.subject.subjectRevision, 2);
  assert.equal(result.subject.marketId, "another-test-market");
});

test("foreign and inactive accounts cannot create subjects", async () => {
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
          userId: id("d"),
        }),
      },
      "not_found",
    ],
  ] as const) {
    const { deps, calls } = setup(overrides);

    assert.deepEqual(
      await ensureSellerVerificationSubject(command, deps),
      { ok: false, code },
    );

    assert.deepEqual(calls, ["connect"]);
  }
});

test("submitted, under-review and terminal applications cannot mutate subjects", async () => {
  for (const status of [
    "submitted",
    "underReview",
    "approved",
    "rejected",
    "withdrawn",
  ]) {
    const { deps, calls } = setup({
      findApplication: async () => ({
        ...application,
        status,
      }),
    });

    assert.deepEqual(
      await ensureSellerVerificationSubject(command, deps),
      { ok: false, code: "conflict" },
    );

    assert.deepEqual(calls, ["connect"]);
  }
});

test("stale subject revision and application timestamp are conflicts", async () => {
  const { deps, calls } = setup();

  for (const changes of [
    { expectedSubjectRevision: 1 },
    { expectedUpdatedAt: "2026-11-30T00:00:00.000Z" },
  ]) {
    assert.deepEqual(
      await ensureSellerVerificationSubject({
        ...command,
        ...changes,
      }, deps),
      { ok: false, code: "conflict" },
    );
  }

  assert.deepEqual(calls, ["connect", "connect"]);
});

test("inconsistent pointer and historical ownership fail closed", async () => {
  for (const latest of [
    null,
    { ...previous, userId: id("d") },
    { ...previous, sourceIdentityRevision: 2 },
    { ...previous, sellerType: "individual" },
  ]) {
    const { deps } = setup({
      findApplication: async () => ({
        ...application,
        verificationSubjectRevision: 1,
      }),

      findLatestSubject: async () => latest,
    });

    assert.deepEqual(
      await ensureSellerVerificationSubject({
        ...command,
        expectedSubjectRevision: 1,
      }, deps),
      { ok: false, code: "unavailable" },
    );
  }
});

test("market denial and pointer conflict prevent subject insertion", async () => {
  const denied = setup();

  assert.deepEqual(
    await ensureSellerVerificationSubject(command, {
      ...denied.deps,
      authorizeMarket: async () => false,
    }),
    { ok: false, code: "market_denied" },
  );

  assert.deepEqual(denied.calls, ["connect"]);

  const conflicting = setup({
    advanceSubjectPointer: async () => false,
  });

  assert.deepEqual(
    await ensureSellerVerificationSubject(command, conflicting.deps),
    { ok: false, code: "conflict" },
  );

  assert.deepEqual(conflicting.calls, ["connect", "market"]);
});

test("database uniqueness and audit failures return safe errors", async () => {
  const duplicate = setup({
    appendSubject: async () => {
      throw { code: 11000 };
    },
  });

  assert.deepEqual(
    await ensureSellerVerificationSubject(command, duplicate.deps),
    { ok: false, code: "conflict" },
  );

  const failed = setup({
    appendAudit: async () => {
      throw new Error("Private audit error");
    },
  });

  assert.deepEqual(
    await ensureSellerVerificationSubject(command, failed.deps),
    { ok: false, code: "unavailable" },
  );
});
