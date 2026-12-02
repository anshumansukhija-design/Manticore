import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose, { type ClientSession } from "mongoose";

import {
  sellerAgreementPublicationSchema,
  selectPublishedSellerAgreement,
  type SellerAgreementPublication as Publication,
} from "../auth/seller-agreement-policy";

import {
  SellerAgreementPublication,
} from "../models/seller-agreement";

import {
  changeSellerAgreementPublication,
  resolveEffectiveSellerAgreement,
  type AgreementPublicationRepository,
} from "./seller-agreement-publication-service";

const id = (value: string) => value.repeat(24);

const adminId = id("a");
const authorId = id("b");

const now = "2026-12-04T00:00:00.000Z";
const recordedAt = "2026-12-01T00:00:00.000Z";
const effectiveFrom = "2026-12-03T00:00:00.000Z";
const validUntil = "2026-12-05T00:00:00.000Z";

const scope = {
  marketId: "test-market",
  sellerType: "business" as const,
};

const agreement = {
  ...scope,
  agreementRevisionId: id("c"),
  agreementVersion: 1,
  language: "en-IN",

  agreementDigest: "a".repeat(64),
  feeTermsDigest: "b".repeat(64),

  agreementContentId: id("d"),
  feeTermsContentId: id("e"),
  authorUserId: authorId,

  recordedAt,
  effectiveFrom,
};

const publication: Publication = {
  ...scope,
  publicationId: id("f"),
  agreementRevisionId: agreement.agreementRevisionId,
  agreementVersion: 1,
  publicationSequence: 1,
  action: "publish",
  actorUserId: adminId,
  governanceDecisionId: id("1"),
  recordedAt: now,
};

const command = {
  ...scope,
  action: "publish",
  agreementRevisionId: agreement.agreementRevisionId,
  expectedSequence: 0,
  governanceDecisionId: publication.governanceDecisionId,
  reason: "Synthetic agreement publication",
};

const withdrawal = {
  ...scope,
  action: "withdraw",
  expectedSequence: 1,
  governanceDecisionId: id("2"),
  reason: "Synthetic agreement withdrawal",
};

const selection = {
  scope,
  latestPublication: publication,
  candidate: agreement,
  evaluatedAt: now,
};

function setup(
  overrides: Partial<AgreementPublicationRepository> = {},
) {
  const session = {} as ClientSession;
  const calls: string[] = [];
  const records: Publication[] = [];

  const repository: AgreementPublicationRepository = {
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

    findLatestPublication: async (requested, active) => {
      assert.deepEqual(requested, scope);
      assert.equal(active, session);
      return null;
    },

    findCandidate: async (revisionId, active) => {
      assert.equal(active, session);
      assert.equal(
        revisionId,
        agreement.agreementRevisionId,
      );
      return agreement;
    },

    appendPublication: async (record, active) => {
      assert.equal(active, session);
      records.push(record);
      calls.push("publication");
    },

    appendAudit: async (record, reason, requestId, active) => {
      assert.equal(active, session);
      assert.equal(record, records[0]);
      assert.ok(reason);
      assert.ok(requestId);
      calls.push("audit");
    },

    ...overrides,
  };

  const mutation = {
    repository,
    resolveUserId: async () => adminId,
    now: () => new Date(now),

    // Synthetic test-only authorization.
    authorizeChange: async (
      context: unknown,
      active: ClientSession,
    ) => {
      assert.equal(active, session);
      assert.ok(Object.isFrozen(context));
      calls.push("authorization");
      return { validUntil };
    },
  };

  const resolution = {
    repository,
    now: () => new Date(now),

    // Synthetic test-only governance validation.
    validateGovernance: async (
      context: unknown,
      active: ClientSession,
    ) => {
      assert.equal(active, session);
      assert.ok(Object.isFrozen(context));
      calls.push("governance");
      return { validUntil };
    },
  };

  return {
    calls,
    records,
    mutation,
    resolution,
  };
}

test("publication record preserves exact governance and actor references", async () => {
  const { publicationId, ...fields } =
    publication;

  const doc =
    new SellerAgreementPublication({
      _id: publicationId,
      ...fields,
    });

  await doc.validate();

  assert.equal(doc.publicationSequence, 1);
  assert.equal(doc.agreementVersion, 1);
  assert.equal(
    doc.governanceDecisionId.toString(),
    publication.governanceDecisionId,
  );

  assert.ok(
    sellerAgreementPublicationSchema
      .safeParse(publication).success,
  );
});

test("publication model denies invalid versions, scopes and authority fields", async () => {
  const { publicationId, ...fields } =
    publication;

  for (const changes of [
    { publicationSequence: 0 },
    { agreementVersion: 1.5 },
    { marketId: "../foreign" },
    { sellerType: "unknown" },
    { governanceDecisionId: null },
    { actorUserId: null },
    { action: "scheduled" },
  ]) {
    await assert.rejects(
      new SellerAgreementPublication({
        _id: publicationId,
        ...fields,
        ...changes,
      }).validate(),
      mongoose.Error.ValidationError,
    );
  }

  assert.throws(
    () => new SellerAgreementPublication({
      ...fields,
      approved: true,
    }),
  );
});

test("publication sequences are unique and history cannot be mutated", async () => {
  assert.ok(
    SellerAgreementPublication.schema.indexes().some(
      ([keys, options]) =>
        keys.marketId === 1 &&
        keys.sellerType === 1 &&
        keys.publicationSequence === 1 &&
        options.unique === true,
    ),
  );

  await assert.rejects(
    SellerAgreementPublication.updateOne(
      { _id: publication.publicationId },
      { $set: { agreementVersion: 99 } },
    ).exec(),
    /append-only/,
  );

  await assert.rejects(
    SellerAgreementPublication.deleteOne({
      _id: publication.publicationId,
    }).exec(),
    /append-only/,
  );
});

test("structural selection binds the exact published candidate", () => {
  const result =
    selectPublishedSellerAgreement(selection);

  assert.ok(result.ok);
  assert.deepEqual(result.agreement, agreement);
  assert.deepEqual(result.publication, publication);
});

test("candidate existence never establishes publication", () => {
  assert.deepEqual(
    selectPublishedSellerAgreement({
      ...selection,
      latestPublication: null,
    }),
    { ok: false, code: "unpublished" },
  );
});

test("withdrawal never falls back to an older agreement", () => {
  assert.deepEqual(
    selectPublishedSellerAgreement({
      ...selection,
      latestPublication: {
        ...publication,
        action: "withdraw",
        publicationSequence: 2,
      },
    }),
    { ok: false, code: "withdrawn" },
  );
});

test("foreign and superseding unpublished candidates are rejected", () => {
  for (const changes of [
    { agreementRevisionId: id("2") },
    { agreementVersion: 2 },
    { marketId: "foreign-market" },
    { sellerType: "individual" },
  ]) {
    assert.deepEqual(
      selectPublishedSellerAgreement({
        ...selection,
        candidate: {
          ...agreement,
          ...changes,
        },
      }),
      {
        ok: false,
        code: "publication_mismatch",
      },
    );
  }
});

test("premature publication cannot establish effective terms", () => {
  assert.deepEqual(
    selectPublishedSellerAgreement({
      ...selection,
      candidate: {
        ...agreement,
        effectiveFrom: validUntil,
      },
    }),
    { ok: false, code: "not_effective" },
  );
});

test("publication and resolution require trusted authorization", async () => {
  const { mutation, resolution, calls } = setup();

  assert.deepEqual(
    await changeSellerAgreementPublication(
      command,
      {
        ...mutation,
        authorizeChange: undefined,
      },
    ),
    { ok: false, code: "authorization_required" },
  );

  assert.deepEqual(
    await resolveEffectiveSellerAgreement(
      scope,
      {
        ...resolution,
        validateGovernance: undefined,
      },
    ),
    { ok: false, code: "authorization_required" },
  );

  assert.deepEqual(calls, []);
});

test("caller-injected actors, approval and publication time are invalid", async () => {
  const { mutation, calls } = setup();

  for (const changes of [
    { actorUserId: adminId },
    { approved: true },
    { recordedAt: now },
    { agreementVersion: 99 },
    { expectedSequence: -1 },
  ]) {
    assert.deepEqual(
      await changeSellerAgreementPublication({
        ...command,
        ...changes,
      }, mutation),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(calls, []);
});

test("authorized publication records consecutive sequence and audit", async () => {
  const { mutation, records, calls } = setup();

  const result =
    await changeSellerAgreementPublication(
      command, mutation,
    );

  assert.ok(result.ok);

  assert.deepEqual(result, {
    ok: true,
    publicationId: records[0].publicationId,
    publicationSequence: 1,
    agreementRevisionId:
      agreement.agreementRevisionId,
    agreementVersion: 1,
    action: "publish",
  });

  assert.equal(records[0].actorUserId, adminId);
  assert.equal(records[0].recordedAt, now);

  assert.deepEqual(calls, [
    "connect",
    "authorization",
    "publication",
    "audit",
  ]);
});

test("inactive and unauthorized administrators cannot publish", async () => {
  const cases:
    Partial<AgreementPublicationRepository>[] = [
      {
        findAccountStatus: async () => "suspended",
      },
      {
        listActiveGrants: async () => [],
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
          scopeId: id("2"),
        }],
      },
    ];

  for (const overrides of cases) {
    const { mutation, records } = setup(overrides);

    assert.deepEqual(
      await changeSellerAgreementPublication(
        command, mutation,
      ),
      { ok: false, code: "forbidden" },
    );

    assert.deepEqual(records, []);
  }
});

test("candidate author cannot publish their own agreement", async () => {
  const { mutation, records } = setup({
    findCandidate: async () => ({
      ...agreement,
      authorUserId: adminId,
    }),
  });

  assert.deepEqual(
    await changeSellerAgreementPublication(
      command, mutation,
    ),
    { ok: false, code: "forbidden" },
  );

  assert.deepEqual(records, []);
});

test("future-dated candidate cannot displace effective terms", async () => {
  const { mutation, records } = setup({
    findCandidate: async () => ({
      ...agreement,
      effectiveFrom: validUntil,
    }),
  });

  assert.deepEqual(
    await changeSellerAgreementPublication(
      command, mutation,
    ),
    { ok: false, code: "not_effective" },
  );

  assert.deepEqual(records, []);
});

test("stale publication sequence and repeated version are conflicts", async () => {
  const { mutation, records } = setup({
    findLatestPublication: async () => publication,
  });

  for (const expectedSequence of [0, 1]) {
    assert.deepEqual(
      await changeSellerAgreementPublication({
        ...command,
        expectedSequence,
      }, mutation),
      { ok: false, code: "conflict" },
    );
  }

  assert.deepEqual(records, []);
});

test("new governed version can supersede an older publication", async () => {
  const newer = {
    ...agreement,
    agreementRevisionId: id("3"),
    agreementVersion: 2,
    feeTermsDigest: "c".repeat(64),
  };

  const { mutation, records } = setup({
    findLatestPublication: async () => publication,

    findCandidate: async revisionId =>
      revisionId === newer.agreementRevisionId
        ? newer
        : agreement,
  });

  const result =
    await changeSellerAgreementPublication({
      ...command,
      agreementRevisionId: newer.agreementRevisionId,
      expectedSequence: 1,
    }, mutation);

  assert.ok(result.ok);
  assert.equal(result.agreementVersion, 2);
  assert.equal(result.publicationSequence, 2);
  assert.equal(records[0].agreementRevisionId,
    newer.agreementRevisionId);
});

test("withdrawal appends exact revision and new governance decision", async () => {
  const { mutation, records } = setup({
    findLatestPublication: async () => publication,
  });

  const result =
    await changeSellerAgreementPublication(
      withdrawal, mutation,
    );

  assert.ok(result.ok);
  assert.equal(result.action, "withdraw");
  assert.equal(result.publicationSequence, 2);
  assert.equal(result.agreementVersion, 1);

  assert.equal(
    records[0].governanceDecisionId,
    withdrawal.governanceDecisionId,
  );
});

test("withdrawn version cannot silently be restored", async () => {
  const { mutation, records } = setup({
    findLatestPublication: async () => ({
      ...publication,
      action: "withdraw",
      publicationSequence: 2,
    }),
  });

  assert.deepEqual(
    await changeSellerAgreementPublication({
      ...command,
      expectedSequence: 2,
    }, mutation),
    { ok: false, code: "conflict" },
  );

  assert.deepEqual(records, []);
});

test("denied, malformed and expired attestations cannot authorize writes", async () => {
  for (const attestation of [
    false,
    true,
    null,
    { validUntil: now },
    { validUntil: "invalid" },
  ]) {
    const { mutation, records } = setup();

    assert.deepEqual(
      await changeSellerAgreementPublication(
        command,
        {
          ...mutation,
          authorizeChange: async () => attestation,
        },
      ),
      { ok: false, code: "authorization_denied" },
    );

    assert.deepEqual(records, []);
  }
});

test("effective resolver returns the exact authorized published version", async () => {
  const { resolution, calls } = setup({
    findLatestPublication: async () => publication,
  });

  assert.deepEqual(
    await resolveEffectiveSellerAgreement(
      scope, resolution,
    ),
    {
      ok: true,
      agreement,
      publicationSequence: 1,
      evaluatedAt: now,
    },
  );

  assert.deepEqual(calls, [
    "connect",
    "governance",
  ]);
});

test("resolution denies unpublished and withdrawn scopes", async () => {
  for (const latest of [
    null,
    { ...publication, action: "withdraw" },
  ]) {
    const { resolution } = setup({
      findLatestPublication: async () => latest,

      findCandidate: async () => {
        assert.fail(
          "Inactive publication must not select a candidate",
        );
      },
    });

    assert.deepEqual(
      await resolveEffectiveSellerAgreement(
        scope, resolution,
      ),
      {
        ok: false,
        code: latest ? "withdrawn" : "unpublished",
      },
    );
  }
});

test("authorization expiring during resolution denies the snapshot", async () => {
  const { resolution } = setup({
    findLatestPublication: async () => publication,
  });

  const times = [
    new Date(now),
    new Date(validUntil),
  ];

  assert.deepEqual(
    await resolveEffectiveSellerAgreement(
      scope,
      {
        ...resolution,
        now: () =>
          times.shift() ?? new Date(validUntil),
      },
    ),
    { ok: false, code: "authorization_denied" },
  );
});

test("database uniqueness and audit failures do not return success", async () => {
  const duplicate = setup({
    appendPublication: async () => {
      throw { code: 11000 };
    },
  });

  assert.deepEqual(
    await changeSellerAgreementPublication(
      command, duplicate.mutation,
    ),
    { ok: false, code: "conflict" },
  );

  const failing = setup({
    appendAudit: async () => {
      throw new Error("Private audit failure");
    },
  });

  assert.deepEqual(
    await changeSellerAgreementPublication(
      command, failing.mutation,
    ),
    { ok: false, code: "unavailable" },
  );
});

test("foreign publication and malformed candidate history fail closed", async () => {
  const foreign = setup({
    findLatestPublication: async () => ({
      ...publication,
      marketId: "foreign-market",
    }),
  });

  assert.deepEqual(
    await resolveEffectiveSellerAgreement(
      scope, foreign.resolution,
    ),
    { ok: false, code: "unavailable" },
  );

  const missing = setup({
    findLatestPublication: async () => publication,
    findCandidate: async () => null,
  });

  assert.deepEqual(
    await resolveEffectiveSellerAgreement(
      scope, missing.resolution,
    ),
    { ok: false, code: "unavailable" },
  );
});
