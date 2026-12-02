import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import type { ClientSession } from "mongoose";
import type { z } from "zod";

import {
  prepareSellerAgreement,
  acceptSellerAgreement,
  type AgreementAcceptanceRepository,
} from "./seller-agreement-acceptance-service";

import type {
  sellerAgreementAcceptanceSchema,
} from "../auth/seller-agreement-policy";

type Acceptance = z.infer<
  typeof sellerAgreementAcceptanceSchema
>;

const id = (value: string) => value.repeat(24);

const hash = (text: string) =>
  createHash("sha256").update(text, "utf8").digest("hex");

const actor = id("a");
const applicationId = id("b");

const createdAt = "2026-12-01T00:00:00.000Z";
const effectiveFrom = "2026-12-02T00:00:00.000Z";
const presentedAt = "2026-12-03T00:00:00.000Z";
const now = "2026-12-04T00:00:00.000Z";
const validUntil = "2026-12-05T00:00:00.000Z";

const agreementText = "Synthetic test agreement only.";
const feeTermsText = "Synthetic test fee document only.";

const application = {
  applicationId,
  userId: actor,
  applicationVersion: 1,
  identityRevision: 1,
  verificationSubjectRevision: 1,
  sellerType: "business",
  status: "draft",
  updatedAt: now,
};

const subject = {
  applicationId,
  applicationVersion: 1,
  subjectRevision: 1,
  sourceIdentityRevision: 1,
  sourceApplicationUpdatedAt: createdAt,
  userId: actor,
  createdBy: actor,
  marketId: "test-market",
  sellerType: "business",
};

const scope = {
  marketId: subject.marketId,
  sellerType: "business" as const,
};

const agreement = {
  ...scope,
  agreementRevisionId: id("c"),
  agreementVersion: 1,
  language: "en-IN",

  agreementDigest: hash(agreementText),
  feeTermsDigest: hash(feeTermsText),

  agreementContentId: id("d"),
  feeTermsContentId: id("e"),
  authorUserId: id("f"),

  recordedAt: createdAt,
  effectiveFrom,
};

const publication = {
  ...scope,
  publicationId: id("1"),
  agreementRevisionId: agreement.agreementRevisionId,
  agreementVersion: 1,
  publicationSequence: 1,
  action: "publish",
  actorUserId: id("2"),
  governanceDecisionId: id("3"),
  recordedAt: effectiveFrom,
};

const effective = {
  ok: true as const,
  agreement,
  publicationSequence: 1,
  evaluatedAt: now,
};

const prepared = {
  presentationRecordId: id("4"),
  agreementText,
  feeTermsText,
  validUntil,
};

const evidence = {
  presentationRecordId: prepared.presentationRecordId,
  signerUserId: actor,
  signerAuthorityRecordId: id("5"),
  noticeRecordId: id("6"),
  presentedAt,
  validUntil,
};

const command = {
  applicationId,
  expectedUpdatedAt: now,
  expectedSubjectRevision: 1,

  expectedAgreementRevisionId:
    agreement.agreementRevisionId,

  expectedAgreementVersion: 1,
  expectedPublicationSequence: 1,

  expectedAgreementDigest:
    agreement.agreementDigest,

  expectedFeeTermsDigest:
    agreement.feeTermsDigest,

  presentationRecordId:
    prepared.presentationRecordId,

  accept: true,
};

const existing: Acceptance = {
  ...scope,

  acceptanceId: id("7"),

  agreementRevisionId:
    agreement.agreementRevisionId,

  agreementVersion: 1,
  language: agreement.language,

  agreementDigest:
    agreement.agreementDigest,

  feeTermsDigest:
    agreement.feeTermsDigest,

  effectiveFrom,

  applicationId,
  applicationVersion: 1,
  identityRevision: 1,
  subjectRevision: 1,

  userId: actor,
  signerUserId: actor,

  signerAuthorityRecordId:
    evidence.signerAuthorityRecordId,

  presentationRecordId:
    prepared.presentationRecordId,

  noticeRecordId:
    evidence.noticeRecordId,

  presentedAt,
  acceptedAt: now,
};

function setup(
  overrides: Partial<AgreementAcceptanceRepository> = {},
) {
  const session = {} as ClientSession;
  const calls: string[] = [];
  const records: Acceptance[] = [];

  const repository: AgreementAcceptanceRepository = {
    connect: async () => {
      calls.push("connect");
    },

    async runTransaction<T>(
      work: (active: ClientSession) => Promise<T>,
    ) {
      return work(session);
    },

    findAccountStatus: async () => "active",

    findApplication: async (
      target, owner, active,
    ) => {
      assert.equal(target, applicationId);
      assert.equal(owner, actor);
      assert.equal(active, session);
      return application;
    },

    findLatestSubject: async (
      target, active,
    ) => {
      assert.equal(target, applicationId);
      assert.equal(active, session);
      return subject;
    },

    resolveAgreement: async (
      requested, validator, _clock, active,
    ) => {
      assert.deepEqual(requested, scope);
      assert.equal(typeof validator, "function");
      assert.equal(active, session);
      calls.push("agreement");
      return effective;
    },

    findLatestPublication: async () =>
      publication,

    findAcceptance: async (requested, active) => {
      assert.equal(active, session);

      assert.deepEqual(requested, {
        applicationId,
        applicationVersion: 1,
        subjectRevision: 1,

        agreementRevisionId:
          agreement.agreementRevisionId,
      });

      return null;
    },

    advanceApplication: async (
      current, updatedAt, active,
    ) => {
      assert.deepEqual(current, application);
      assert.equal(active, session);

      assert.ok(
        updatedAt.getTime() > Date.parse(now),
      );

      calls.push("advance");
      return true;
    },

    appendAcceptance: async (record, active) => {
      assert.equal(active, session);
      records.push(record);
      calls.push("acceptance");
    },

    appendAcceptanceAudit: async (
      record, requestId, active,
    ) => {
      assert.equal(active, session);
      assert.equal(record, records[0]);
      assert.ok(requestId);
      calls.push("audit");
    },

    ...overrides,
  };

  const deps = {
    repository,
    resolveUserId: async () => actor,
    now: () => new Date(now),

    // Synthetic adapters for unit tests only.
    validateGovernance: async () => ({
      validUntil,
    }),

    preparePresentation: async (
      context: unknown,
      active: ClientSession,
    ) => {
      assert.ok(Object.isFrozen(context));
      assert.equal(active, session);
      calls.push("presentation");
      return prepared;
    },

    authorizeAcceptance: async (
      context: unknown,
      active: ClientSession,
    ) => {
      assert.ok(Object.isFrozen(context));
      assert.equal(active, session);
      calls.push("authorization");
      return evidence;
    },
  };

  return { deps, calls, records };
}

test("agreement preparation and acceptance require all trusted adapters", async () => {
  const { deps, calls } = setup();

  assert.deepEqual(
    await prepareSellerAgreement(
      { applicationId },
      {
        ...deps,
        preparePresentation: undefined,
      },
    ),
    { ok: false, code: "authorization_required" },
  );

  assert.deepEqual(
    await acceptSellerAgreement(command, {
      ...deps,
      authorizeAcceptance: undefined,
    }),
    { ok: false, code: "authorization_required" },
  );

  assert.deepEqual(
    await acceptSellerAgreement(command, {
      ...deps,
      validateGovernance: undefined,
    }),
    { ok: false, code: "authorization_required" },
  );

  assert.deepEqual(calls, []);
});

test("strict commands require express assent and reject injected authority", async () => {
  const { deps, calls } = setup();

  for (const changes of [
    { accept: false },
    { userId: actor },
    { signerUserId: actor },
    { acceptedAt: now },
    { presentedAt },
    { approved: true },
    { signerAuthorityRecordId: id("5") },
  ]) {
    assert.deepEqual(
      await acceptSellerAgreement({
        ...command,
        ...changes,
      }, deps),
      { ok: false, code: "invalid" },
    );
  }

  assert.deepEqual(
    await prepareSellerAgreement({
      applicationId,
      agreementRevisionId:
        agreement.agreementRevisionId,
    }, deps),
    { ok: false, code: "invalid" },
  );

  assert.deepEqual(calls, []);
});

test("preparation returns verified plain text and only permitted metadata", async () => {
  const { deps, calls, records } = setup();

  const result =
    await prepareSellerAgreement(
      { applicationId }, deps,
    );

  assert.deepEqual(result, {
    ok: true,
    applicationId,
    updatedAt: now,
    subjectRevision: 1,

    agreementRevisionId:
      agreement.agreementRevisionId,

    agreementVersion: 1,
    publicationSequence: 1,

    agreementDigest:
      agreement.agreementDigest,

    feeTermsDigest:
      agreement.feeTermsDigest,

    effectiveFrom,
    language: agreement.language,

    presentationRecordId:
      prepared.presentationRecordId,

    agreementText,
    feeTermsText,
  });

  assert.deepEqual(calls, [
    "connect",
    "agreement",
    "presentation",
    "agreement",
  ]);

  assert.deepEqual(records, []);
});

test("tampered, empty and oversized documents cannot be presented", async () => {
  for (const changes of [
    { agreementText: "Changed document" },
    { feeTermsText: "Changed fee terms" },
    { agreementText: "" },
    { agreementText: "x".repeat(262_145) },
  ]) {
    const { deps, records } = setup();

    const result =
      await prepareSellerAgreement(
        { applicationId },
        {
          ...deps,
          preparePresentation: async () => ({
            ...prepared,
            ...changes,
          }),
        },
      );

    assert.ok(!result.ok);
    assert.ok([
      "authorization_denied",
      "content_mismatch",
    ].includes(result.code));

    assert.deepEqual(records, []);
  }
});

test("authorized acceptance appends an exact historical record and safe receipt", async () => {
  const { deps, calls, records } = setup();

  const result =
    await acceptSellerAgreement(command, deps);

  assert.ok(result.ok);
  assert.equal(records.length, 1);

  assert.deepEqual(records[0], {
    ...existing,
    acceptanceId: result.acceptanceId,
  });

  assert.deepEqual(result, {
    ok: true,
    acceptanceId: records[0].acceptanceId,
    applicationId,

    agreementRevisionId:
      agreement.agreementRevisionId,

    agreementVersion: 1,
    subjectRevision: 1,
    acceptedAt: now,
    effectiveFrom,

    updatedAt: new Date(
      Date.parse(now) + 1,
    ).toISOString(),
  });

  assert.deepEqual(calls, [
    "connect",
    "agreement",
    "authorization",
    "agreement",
    "advance",
    "acceptance",
    "audit",
  ]);
});

test("inactive and foreign accounts cannot prepare or accept agreements", async () => {
  const cases: Array<{
    overrides: Partial<AgreementAcceptanceRepository>;
    code: "forbidden" | "not_found";
  }> = [
    {
      overrides: {
        findAccountStatus: async () => "suspended",
      },
      code: "forbidden",
    },
    {
      overrides: {
        findApplication: async () => null,
      },
      code: "not_found",
    },
    {
      overrides: {
        findApplication: async () => ({
          ...application,
          userId: id("8"),
        }),
      },
      code: "not_found",
    },
  ];

  for (const item of cases) {
    const { deps, records } =
      setup(item.overrides);

    assert.deepEqual(
      await prepareSellerAgreement(
        { applicationId }, deps,
      ),
      { ok: false, code: item.code },
    );

    assert.deepEqual(
      await acceptSellerAgreement(
        command, deps,
      ),
      { ok: false, code: item.code },
    );

    assert.deepEqual(records, []);
  }
});

test("acceptance is restricted to editable onboarding states", async () => {
  for (const status of [
    "submitted",
    "underReview",
    "approved",
    "rejected",
    "withdrawn",
  ]) {
    const { deps } = setup({
      findApplication: async () => ({
        ...application,
        status,
      }),
    });

    assert.deepEqual(
      await acceptSellerAgreement(
        command, deps,
      ),
      { ok: false, code: "conflict" },
    );
  }

  const allowed = setup({
    findApplication: async () => ({
      ...application,
      status: "needsInformation",
    }),

    advanceApplication: async () => true,
  });

  assert.ok(
    (await acceptSellerAgreement(
      command, allowed.deps,
    )).ok,
  );
});

test("missing and stale identity subjects cannot accept terms", async () => {
  for (const value of [
    null,
    { ...subject, subjectRevision: 2 },
    { ...subject, sourceIdentityRevision: 2 },
    { ...subject, userId: id("8") },
    { ...subject, sellerType: "individual" },
  ]) {
    const { deps, records } = setup({
      findLatestSubject: async () => value,
    });

    assert.deepEqual(
      await acceptSellerAgreement(
        command, deps,
      ),
      { ok: false, code: "subject_stale" },
    );

    assert.deepEqual(records, []);
  }
});

test("stale application, agreement and content expectations are conflicts", async () => {
  for (const changes of [
    { expectedUpdatedAt: createdAt },
    { expectedSubjectRevision: 2 },
    { expectedAgreementRevisionId: id("8") },
    { expectedAgreementVersion: 2 },
    { expectedPublicationSequence: 2 },
    { expectedAgreementDigest: "0".repeat(64) },
    { expectedFeeTermsDigest: "0".repeat(64) },
  ]) {
    const { deps, records } = setup();

    assert.deepEqual(
      await acceptSellerAgreement({
        ...command,
        ...changes,
      }, deps),
      { ok: false, code: "conflict" },
    );

    assert.deepEqual(records, []);
  }
});

test("unpublished withdrawn and foreign agreements cannot be accepted", async () => {
  for (const code of [
    "unpublished",
    "withdrawn",
    "authorization_denied",
  ] as const) {
    const { deps } = setup({
      resolveAgreement: async () => ({
        ok: false,
        code,
      }),
    });

    assert.deepEqual(
      await acceptSellerAgreement(command, deps),
      { ok: false, code: "agreement_unavailable" },
    );
  }

  const foreign = setup({
    resolveAgreement: async () => ({
      ...effective,

      agreement: {
        ...agreement,
        marketId: "foreign-market",
      },
    }),
  });

  assert.deepEqual(
    await acceptSellerAgreement(
      command, foreign.deps,
    ),
    { ok: false, code: "agreement_unavailable" },
  );
});

test("invalid signer authority, presentation and expiry fail closed", async () => {
  for (const proof of [
    false,
    true,
    null,
    {
      ...evidence,
      signerUserId: id("8"),
    },
    {
      ...evidence,
      presentationRecordId: id("8"),
    },
    {
      ...evidence,
      signerAuthorityRecordId: null,
    },
    {
      ...evidence,
      presentedAt: createdAt,
    },
    {
      ...evidence,
      presentedAt: validUntil,
    },
    {
      ...evidence,
      validUntil: now,
    },
  ]) {
    const { deps, records } = setup();

    assert.deepEqual(
      await acceptSellerAgreement(command, {
        ...deps,
        authorizeAcceptance: async () => proof,
      }),
      { ok: false, code: "authorization_denied" },
    );

    assert.deepEqual(records, []);
  }
});

test("duplicate acceptance is blocked and inconsistent history fails closed", async () => {
  const duplicate = setup({
    findAcceptance: async () => existing,
  });

  assert.deepEqual(
    await acceptSellerAgreement(
      command, duplicate.deps,
    ),
    { ok: false, code: "already_accepted" },
  );

  assert.deepEqual(
    await prepareSellerAgreement(
      { applicationId }, duplicate.deps,
    ),
    { ok: false, code: "already_accepted" },
  );

  const invalid = setup({
    findAcceptance: async () => ({
      ...existing,
      identityRevision: 2,
    }),
  });

  assert.deepEqual(
    await acceptSellerAgreement(
      command, invalid.deps,
    ),
    { ok: false, code: "unavailable" },
  );
});

test("governance failure or changed version during acceptance prevents writes", async () => {
  for (const mode of [
    "withdrawn",
    "changed",
  ]) {
    let reads = 0;

    const { deps, records } = setup({
      resolveAgreement: async () =>
        ++reads === 1
          ? effective
          : mode === "withdrawn"
            ? {
                ok: false,
                code: "withdrawn",
              }
            : {
                ...effective,
                publicationSequence: 2,
              },
    });

    assert.deepEqual(
      await acceptSellerAgreement(
        command, deps,
      ),
      {
        ok: false,
        code: mode === "withdrawn"
          ? "agreement_unavailable"
          : "conflict",
      },
    );

    assert.deepEqual(records, []);
  }
});

test("competing application mutations prevent acceptance insertion", async () => {
  const { deps, records } = setup({
    advanceApplication: async () => false,
  });

  assert.deepEqual(
    await acceptSellerAgreement(command, deps),
    { ok: false, code: "conflict" },
  );

  assert.deepEqual(records, []);
});

test("duplicate inserts and audit failures cannot return successful receipts", async () => {
  const duplicate = setup({
    appendAcceptance: async () => {
      throw { code: 11000 };
    },
  });

  assert.deepEqual(
    await acceptSellerAgreement(
      command, duplicate.deps,
    ),
    { ok: false, code: "conflict" },
  );

  const failed = setup({
    appendAcceptanceAudit: async () => {
      throw new Error("Private audit failure");
    },
  });

  assert.deepEqual(
    await acceptSellerAgreement(
      command, failed.deps,
    ),
    { ok: false, code: "unavailable" },
  );
});
