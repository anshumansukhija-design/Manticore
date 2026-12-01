import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createHash } from "node:crypto";
import mongoose, {
  Types,
  type ClientSession,
} from "mongoose";

import { UserAccount } from "../models/user-account";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";
import { SellerApplication } from "../models/seller-application";
import { SellerProfile } from "../models/seller-shop";

import {
  SellerVerificationSubjectRevision,
} from "../models/seller-verification-subject";

import {
  SellerAgreementRevision,
  SellerAgreementPublication,
  SellerAgreementAcceptance,
} from "../models/seller-agreement";

import {
  createSellerAgreementRevision,
  createAgreementManagementRepository,
  listSellerAgreementRevisions,
} from "./seller-agreement-management-service";

import {
  changeSellerAgreementPublication,
  createAgreementPublicationRepository,
  resolveEffectiveSellerAgreement,
} from "./seller-agreement-publication-service";

import {
  prepareSellerAgreement,
  acceptSellerAgreement,
  createAgreementAcceptanceRepository,
} from "./seller-agreement-acceptance-service";

import {
  ensureSellerVerificationSubject,
} from "./seller-verification-subject-service";

function assertSafeDatabase() {
  const uri = process.env.MONGODB_URI;

  assert.ok(uri, "MONGODB_URI is required");

  const parsed = new URL(uri);

  assert.ok(
    parsed.protocol === "mongodb:" &&
    ["localhost", "127.0.0.1", "[::1]"]
      .includes(parsed.hostname) &&
    parsed.pathname === "/manticore_test",
    "Only loopback manticore_test is allowed",
  );
}

const newId = () =>
  new Types.ObjectId().toHexString();

const hash = (value: string) =>
  createHash("sha256")
    .update(value, "utf8")
    .digest("hex");

type Prepared = Extract<
  Awaited<ReturnType<typeof prepareSellerAgreement>>,
  { ok: true }
>;

type AcceptanceAuthorization = NonNullable<
  NonNullable<
    Parameters<typeof acceptSellerAgreement>[1]
  >["authorizeAcceptance"]
>;

function acceptanceCommand(
  prepared: Prepared,
  expectedUpdatedAt = prepared.updatedAt,
) {
  return {
    applicationId: prepared.applicationId,
    expectedUpdatedAt,
    expectedSubjectRevision: prepared.subjectRevision,

    expectedAgreementRevisionId:
      prepared.agreementRevisionId,

    expectedAgreementVersion:
      prepared.agreementVersion,

    expectedPublicationSequence:
      prepared.publicationSequence,

    expectedAgreementDigest:
      prepared.agreementDigest,

    expectedFeeTermsDigest:
      prepared.feeTermsDigest,

    presentationRecordId:
      prepared.presentationRecordId,

    accept: true,
  };
}

test(
  "connected agreement workflow preserves exact acceptance, history, concurrency and atomic audit",
  async () => {
    assertSafeDatabase();

    const { connectToDatabase } =
      await import("../db");

    await connectToDatabase();

    assert.equal(
      mongoose.connection.name,
      "manticore_test",
    );

    await Promise.all([
      UserAccount.init(),
      AccessGrant.init(),
      AuditEvent.init(),
      SellerApplication.init(),
      SellerProfile.init(),
      SellerVerificationSubjectRevision.init(),
      SellerAgreementRevision.init(),
      SellerAgreementPublication.init(),
      SellerAgreementAcceptance.init(),
    ]);

    // A different development branch used this collection with a separate
    // key/version schema. MongoDB retains indexes after fixture deletion.
    const indexes = await SellerAgreementAcceptance.collection.indexes();
    const incompatibleIndex = indexes.find(index =>
      index.unique &&
      Object.hasOwn(index.key, "applicationId") &&
      Object.hasOwn(index.key, "key") &&
      Object.hasOwn(index.key, "version"),
    );
    assert.equal(
      incompatibleIndex?.name,
      undefined,
      "Use a fresh isolated database: an incompatible acceptance index is present.",
    );

    const applicant = new Types.ObjectId();
    const author = new Types.ObjectId();
    const publisher = new Types.ObjectId();
    const foreign = new Types.ObjectId();

    const users = [
      applicant, author, publisher, foreign,
    ];

    const applicantId = applicant.toHexString();

    const application = new Types.ObjectId();
    const applicationId = application.toHexString();

    const scope = {
      marketId: "test-agreement-" + newId(),
      sellerType: "business" as const,
    };

    const alternateMarket =
      "test-alternate-" + newId();

    // Controlled test clock avoids sleeping and
    // nondeterministic effective-date boundaries.
    let milliseconds = Date.now() + 1_000;

    const clock = () => new Date(milliseconds);

    const tick = () => {
      milliseconds += 2_000;
    };

    const validUntil = () =>
      new Date(
        milliseconds + 86_400_000,
      ).toISOString();

    const authorDeps = {
      resolveUserId: async () =>
        author.toHexString(),
      now: clock,
    };

    const publisherDeps = {
      resolveUserId: async () =>
        publisher.toHexString(),
      now: clock,
    };

    // Test-only governance attestation. No genuine
    // legal decision or external provider is involved.
    async function testGovernance(
      _context: unknown,
      session: ClientSession,
    ) {
      assert.equal(session.inTransaction(), true);
      return { validUntil: validUntil() };
    }

    const publicationDeps = {
      ...publisherDeps,
      authorizeChange: testGovernance,
    };

    const managementRepository =
      createAgreementManagementRepository();

    const publicationRepository =
      createAgreementPublicationRepository();

    const acceptanceRepository =
      createAgreementAcceptanceRepository();

    const applicantDeps = {
      resolveUserId: async () => applicantId,
      now: clock,
      validateGovernance: testGovernance,
      repository: acceptanceRepository,
    };

    const readApplication = async () => {
      const row =
        await SellerApplication.findById(application);

      assert.ok(row);
      return row;
    };

    const currentToken = async () =>
      (await readApplication()).updatedAt.toISOString();

    const acceptanceCount = () =>
      SellerAgreementAcceptance.countDocuments({
        applicationId,
      });

    const acceptanceAuditCount = () =>
      AuditEvent.countDocuments({
        actorUserId: applicant,
        scopeType: "seller_application",
        scopeId: applicationId,
        action: "seller.agreement.accepted",
      });

    function candidateFixture(version: number) {
      const agreementText =
        "Synthetic agreement document " + version;

      const feeTermsText =
        "Synthetic fee terms document " + version;

      const content = {
        agreementContentId: newId(),
        feeTermsContentId: newId(),
      };

      const command = {
        ...scope,
        ...content,
        expectedVersion: version - 1,
        language: "en-IN",

        effectiveFrom: new Date(
          milliseconds + 1_000,
        ).toISOString(),

        changeReason:
          "Synthetic agreement revision creation",
      };

      const dependencies = {
        ...authorDeps,
        repository: managementRepository,

        authorizeContent: async (
          _context: unknown,
          session: ClientSession,
        ) => {
          assert.equal(session.inTransaction(), true);

          return {
            ...content,
            agreementDigest: hash(agreementText),
            feeTermsDigest: hash(feeTermsText),
            validUntil: validUntil(),
          };
        },
      };

      return {
        command,
        dependencies,
        agreementText,
        feeTermsText,
      };
    }

    type Documents = ReturnType<
      typeof candidateFixture
    >;

    async function prepare(
      documents: Documents,
      version: number,
    ) {
      const presentationRecordId = newId();

      const result = await prepareSellerAgreement({
        applicationId,
      }, {
        ...applicantDeps,

        async preparePresentation(context, session) {
          assert.equal(
            session.inTransaction(), true,
          );

          assert.equal(
            context.actorUserId, applicantId,
          );

          assert.equal(
            context.agreement.agreementVersion,
            version,
          );

          return {
            presentationRecordId,

            agreementText:
              documents.agreementText,

            feeTermsText:
              documents.feeTermsText,

            validUntil: validUntil(),
          };
        },
      });

      assert.ok(result.ok, JSON.stringify(result));

      assert.equal(
        result.agreementText,
        documents.agreementText,
      );

      assert.equal(
        result.feeTermsText,
        documents.feeTermsText,
      );

      assert.equal(result.agreementVersion, version);
      assert.equal(
        result.presentationRecordId,
        presentationRecordId,
      );

      assert.equal(
        "agreementContentId" in result,
        false,
      );

      return result;
    }

    function authorizeFixture(
      prepared: Prepared,
    ): AcceptanceAuthorization {
      const presentedAt = clock().toISOString();
      const signerAuthorityRecordId = newId();
      const noticeRecordId = newId();

      // Synthetic presentation evidence captured from
      // the successful preparation result. This does
      // not replace persistent presentation storage.
      return async (context, session) => {
        assert.equal(session.inTransaction(), true);

        if (
          context.actorUserId !== applicantId ||
          context.application.applicationId !==
            prepared.applicationId ||
          context.application.updatedAt !==
            prepared.updatedAt ||
          context.subject.subjectRevision !==
            prepared.subjectRevision ||
          context.agreement.agreementRevisionId !==
            prepared.agreementRevisionId ||
          context.publication.publicationSequence !==
            prepared.publicationSequence ||
          context.agreement.agreementDigest !==
            prepared.agreementDigest ||
          context.agreement.feeTermsDigest !==
            prepared.feeTermsDigest ||
          context.command.presentationRecordId !==
            prepared.presentationRecordId ||
          context.command.accept !== true
        ) {
          return null;
        }

        return {
          presentationRecordId:
            prepared.presentationRecordId,

          signerUserId: applicantId,
          signerAuthorityRecordId,
          noticeRecordId,
          presentedAt,
          validUntil: validUntil(),
        };
      };
    }

    try {
      await UserAccount.create(
        users.map(user => ({
          _id: user,
          email:
            user.toHexString() + "@example.test",
          status: "active",
        })),
      );

      await AccessGrant.create([
        {
          userId: author,
          role: "admin",
          grantedBy: publisher,
        },
        {
          userId: publisher,
          role: "admin",
          grantedBy: author,
        },
      ]);

      await SellerApplication.create({
        _id: application,
        userId: applicant,

        businessName:
          "Synthetic Agreement Business",

        sellerType: "business",
      });

      const initialSubject =
        await ensureSellerVerificationSubject({
          applicationId,
          marketId: scope.marketId,
          expectedSubjectRevision: 0,
          expectedUpdatedAt: await currentToken(),
        }, {
          resolveUserId: async () => applicantId,

          authorizeMarket: async (
            _context, session,
          ) => {
            assert.equal(
              session.inTransaction(), true,
            );
            return true;
          },
        });

      assert.ok(
        initialSubject.ok,
        JSON.stringify(initialSubject),
      );

      assert.equal(
        initialSubject.subject.subjectRevision,
        1,
      );

      milliseconds = Date.now() + 1_000;

      const first = candidateFixture(1);

      // Fail after an actual candidate audit insert.
      // Both candidate and audit must roll back.
      assert.deepEqual(
        await createSellerAgreementRevision(
          first.command,
          {
            ...first.dependencies,

            repository: {
              ...managementRepository,

              async appendRevisionAudit(...args) {
                await managementRepository
                  .appendRevisionAudit(...args);

                throw new Error(
                  "Injected candidate audit failure",
                );
              },
            },
          },
        ),
        { ok: false, code: "unavailable" },
      );

      assert.equal(
        await SellerAgreementRevision
          .countDocuments(scope),
        0,
      );

      assert.equal(
        await AuditEvent.countDocuments({
          actorUserId: author,
          action:
            "seller.agreement.revision_created",
        }),
        0,
      );

      // Competing candidate creation.
      const candidateRace = await Promise.all([
        createSellerAgreementRevision(
          first.command, first.dependencies,
        ),

        createSellerAgreementRevision(
          first.command, first.dependencies,
        ),
      ]);

      assert.equal(
        candidateRace.filter(row => row.ok).length,
        1,
        JSON.stringify(candidateRace),
      );

      assert.equal(
        candidateRace.filter(row =>
          !row.ok && row.code === "conflict",
        ).length,
        1,
      );

      const revision1 =
        candidateRace.find(row => row.ok);

      assert.ok(revision1?.ok);

      assert.equal(
        revision1.revision.agreementVersion,
        1,
      );

      assert.deepEqual(
        await resolveEffectiveSellerAgreement(
          scope,
          {
            now: clock,
            validateGovernance: testGovernance,
          },
        ),
        { ok: false, code: "unpublished" },
      );

      const publish1 = {
        ...scope,
        action: "publish",
        expectedSequence: 0,

        agreementRevisionId:
          revision1.revision.agreementRevisionId,

        governanceDecisionId: newId(),

        reason:
          "Synthetic first agreement publication",
      };

      // Future-dated candidates cannot become active.
      assert.deepEqual(
        await changeSellerAgreementPublication(
          publish1, publicationDeps,
        ),
        { ok: false, code: "not_effective" },
      );

      tick();

      // Candidate author cannot publish their own terms.
      assert.deepEqual(
        await changeSellerAgreementPublication(
          publish1,
          {
            ...publicationDeps,
            ...authorDeps,
          },
        ),
        { ok: false, code: "forbidden" },
      );

      // Roll back actual publication and audit writes.
      assert.deepEqual(
        await changeSellerAgreementPublication(
          publish1,
          {
            ...publicationDeps,

            repository: {
              ...publicationRepository,

              async appendAudit(...args) {
                await publicationRepository
                  .appendAudit(...args);

                throw new Error(
                  "Injected publication audit failure",
                );
              },
            },
          },
        ),
        { ok: false, code: "unavailable" },
      );

      assert.equal(
        await SellerAgreementPublication
          .countDocuments(scope),
        0,
      );

      assert.equal(
        await AuditEvent.countDocuments({
          actorUserId: publisher,
          action: "seller.agreement.published",
        }),
        0,
      );

      const publishRace = await Promise.all([
        changeSellerAgreementPublication(
          publish1, publicationDeps,
        ),

        changeSellerAgreementPublication(
          publish1, publicationDeps,
        ),
      ]);

      assert.equal(
        publishRace.filter(row => row.ok).length,
        1,
        JSON.stringify(publishRace),
      );

      assert.equal(
        publishRace.filter(row =>
          !row.ok && row.code === "conflict",
        ).length,
        1,
      );

      // Foreign applicants cannot retrieve the terms
      // through somebody else's application.
      assert.deepEqual(
        await prepareSellerAgreement({
          applicationId,
        }, {
          ...applicantDeps,

          resolveUserId: async () =>
            foreign.toHexString(),

          preparePresentation: async () => {
            assert.fail("Foreign presentation");
          },
        }),
        { ok: false, code: "not_found" },
      );

      // Content verification remains mandatory even
      // when the synthetic adapter returns a reference.
      assert.deepEqual(
        await prepareSellerAgreement({
          applicationId,
        }, {
          ...applicantDeps,

          preparePresentation: async () => ({
            presentationRecordId: newId(),
            agreementText: "Altered agreement",
            feeTermsText: first.feeTermsText,
            validUntil: validUntil(),
          }),
        }),
        { ok: false, code: "content_mismatch" },
      );

      const prepared1 =
        await prepare(first, 1);

      const accept1 =
        acceptanceCommand(prepared1);

      const signing1 = {
        ...applicantDeps,
        authorizeAcceptance:
          authorizeFixture(prepared1),
      };

      assert.equal(await acceptanceCount(), 0);

      assert.deepEqual(
        await acceptSellerAgreement({
          ...accept1,
          accept: false,
        }, signing1),
        { ok: false, code: "invalid" },
      );

      // Fail after the real acceptance audit insert.
      // The application token, receipt and audit must
      // all roll back.
      assert.deepEqual(
        await acceptSellerAgreement(
          accept1,
          {
            ...signing1,

            repository: {
              ...acceptanceRepository,

              async appendAcceptanceAudit(...args) {
                await acceptanceRepository
                  .appendAcceptanceAudit(...args);

                throw new Error(
                  "Injected acceptance audit failure",
                );
              },
            },
          },
        ),
        { ok: false, code: "unavailable" },
      );

      assert.equal(await acceptanceCount(), 0);
      assert.equal(await acceptanceAuditCount(), 0);

      assert.equal(
        await currentToken(),
        prepared1.updatedAt,
      );

      const acceptanceRace = await Promise.all([
        acceptSellerAgreement(
          accept1, signing1,
        ),
        acceptSellerAgreement(
          accept1, signing1,
        ),
      ]);

      assert.equal(
        acceptanceRace.filter(row => row.ok).length,
        1,
        JSON.stringify(acceptanceRace),
      );

      assert.equal(
        acceptanceRace.filter(row =>
          !row.ok && row.code === "conflict",
        ).length,
        1,
      );

      const receipt1 =
        acceptanceRace.find(row => row.ok);

      assert.ok(receipt1?.ok);

      assert.equal(await acceptanceCount(), 1);
      assert.equal(await acceptanceAuditCount(), 1);

      assert.equal(
        await currentToken(),
        receipt1.updatedAt,
      );

      tick();

      assert.deepEqual(
        await acceptSellerAgreement(
          acceptanceCommand(
            prepared1,
            await currentToken(),
          ),
          signing1,
        ),
        { ok: false, code: "already_accepted" },
      );

      const stored1 =
        await SellerAgreementAcceptance
          .findById(receipt1.acceptanceId)
          .lean();

      assert.ok(stored1);

      // Create replacement terms without publishing.
      const second = candidateFixture(2);

      const revision2 =
        await createSellerAgreementRevision(
          second.command,
          second.dependencies,
        );

      assert.ok(
        revision2.ok,
        JSON.stringify(revision2),
      );

      assert.equal(
        revision2.revision.agreementVersion,
        2,
      );

      const stillFirst =
        await resolveEffectiveSellerAgreement(
          scope,
          {
            now: clock,
            validateGovernance: testGovernance,
          },
        );

      assert.ok(stillFirst.ok);
      assert.equal(
        stillFirst.agreement.agreementVersion,
        1,
      );

      const history =
        await listSellerAgreementRevisions({
          ...scope,
          limit: 1,
        }, publisherDeps);

      assert.ok(history.ok);

      assert.equal(
        history.revisions[0].agreementVersion,
        2,
      );

      assert.equal(
        history.nextBeforeVersion,
        2,
      );

      assert.equal(
        history.latestPublication?.agreementVersion,
        1,
      );

      const older =
        await listSellerAgreementRevisions({
          ...scope,
          beforeVersion: 2,
        }, publisherDeps);

      assert.ok(older.ok);

      assert.deepEqual(
        older.revisions.map(row =>
          row.agreementVersion,
        ),
        [1],
      );

      assert.equal(older.nextBeforeVersion, null);

      tick();

      const published2 =
        await changeSellerAgreementPublication({
          ...scope,
          action: "publish",
          expectedSequence: 1,

          agreementRevisionId:
            revision2.revision.agreementRevisionId,

          governanceDecisionId: newId(),

          reason:
            "Synthetic replacement terms publication",
        }, publicationDeps);

      assert.ok(
        published2.ok,
        JSON.stringify(published2),
      );

      assert.equal(
        published2.publicationSequence,
        2,
      );

      // Previously accepted terms no longer satisfy
      // the new version's acceptance command.
      assert.deepEqual(
        await acceptSellerAgreement(
          acceptanceCommand(
            prepared1,
            await currentToken(),
          ),
          signing1,
        ),
        { ok: false, code: "conflict" },
      );

      const prepared2 =
        await prepare(second, 2);

      assert.equal(
        prepared2.publicationSequence,
        2,
      );

      assert.notEqual(
        prepared1.agreementDigest,
        prepared2.agreementDigest,
      );

      const signing2 = {
        ...applicantDeps,
        authorizeAcceptance:
          authorizeFixture(prepared2),
      };

      // A new version cannot borrow an old
      // presentation reference.
      assert.deepEqual(
        await acceptSellerAgreement({
          ...acceptanceCommand(prepared2),

          presentationRecordId:
            prepared1.presentationRecordId,
        }, signing2),
        { ok: false, code: "authorization_denied" },
      );

      const receipt2 =
        await acceptSellerAgreement(
          acceptanceCommand(prepared2),
          signing2,
        );

      assert.ok(
        receipt2.ok,
        JSON.stringify(receipt2),
      );

      assert.notEqual(
        receipt1.acceptanceId,
        receipt2.acceptanceId,
      );

      assert.equal(await acceptanceCount(), 2);
      assert.equal(await acceptanceAuditCount(), 2);

      // Historical acceptance is unchanged.
      assert.deepEqual(
        await SellerAgreementAcceptance
          .findById(receipt1.acceptanceId)
          .lean(),
        stored1,
      );

      tick();

      // Change verification scope and return to the
      // original market. Historical acceptance cannot
      // silently carry into a new subject revision.
      for (const [marketId, expected] of [
        [alternateMarket, 1],
        [scope.marketId, 2],
      ] as const) {
        const changed =
          await ensureSellerVerificationSubject({
            applicationId,
            marketId,

            expectedSubjectRevision: expected,

            expectedUpdatedAt:
              await currentToken(),
          }, {
            resolveUserId: async () => applicantId,

            authorizeMarket: async (
              _context, session,
            ) => {
              assert.equal(
                session.inTransaction(), true,
              );
              return true;
            },
          });

        assert.ok(
          changed.ok,
          JSON.stringify(changed),
        );

        assert.equal(
          changed.subject.subjectRevision,
          expected + 1,
        );
      }

      const preparedNewSubject =
        await prepare(second, 2);

      assert.equal(
        preparedNewSubject.subjectRevision,
        3,
      );

      assert.deepEqual(
        await acceptSellerAgreement(
          acceptanceCommand(
            prepared2,
            await currentToken(),
          ),
          signing2,
        ),
        { ok: false, code: "conflict" },
      );

      // Withdrawal never falls back to version one.
      const withdrawal =
        await changeSellerAgreementPublication({
          ...scope,
          action: "withdraw",
          expectedSequence: 2,
          governanceDecisionId: newId(),

          reason:
            "Synthetic agreement withdrawal",
        }, publicationDeps);

      assert.ok(
        withdrawal.ok,
        JSON.stringify(withdrawal),
      );

      assert.equal(
        withdrawal.publicationSequence,
        3,
      );

      assert.deepEqual(
        await resolveEffectiveSellerAgreement(
          scope,
          {
            now: clock,
            validateGovernance: testGovernance,
          },
        ),
        { ok: false, code: "withdrawn" },
      );

      assert.deepEqual(
        await acceptSellerAgreement(
          acceptanceCommand(preparedNewSubject),
          {
            ...applicantDeps,

            authorizeAcceptance:
              authorizeFixture(preparedNewSubject),
          },
        ),
        { ok: false, code: "agreement_unavailable" },
      );

      // Verify exact durable history.
      const revisions =
        await SellerAgreementRevision
          .find(scope)
          .sort({ agreementVersion: 1 });

      assert.deepEqual(
        revisions.map(row =>
          row.agreementVersion,
        ),
        [1, 2],
      );

      const publications =
        await SellerAgreementPublication
          .find(scope)
          .sort({ publicationSequence: 1 });

      assert.deepEqual(
        publications.map(row =>
          row.publicationSequence,
        ),
        [1, 2, 3],
      );

      assert.deepEqual(
        publications.map(row => row.action),
        ["publish", "publish", "withdraw"],
      );

      assert.deepEqual(
        publications.map(row =>
          row.agreementVersion,
        ),
        [1, 2, 2],
      );

      const acceptances =
        await SellerAgreementAcceptance
          .find({ applicationId })
          .sort({ agreementVersion: 1 });

      assert.deepEqual(
        acceptances.map(row =>
          row.agreementVersion,
        ),
        [1, 2],
      );

      for (const row of acceptances) {
        assert.equal(
          row.userId.toString(),
          applicantId,
        );

        assert.equal(
          row.signerUserId.toString(),
          applicantId,
        );

        assert.equal(row.subjectRevision, 1);
      }

      const audits = await AuditEvent.find({
        actorUserId: { $in: users },

        action: {
          $in: [
            "seller.agreement.revision_created",
            "seller.agreement.published",
            "seller.agreement.withdrawn",
            "seller.agreement.accepted",
          ],
        },
      });

      // Two candidates, two publications,
      // two acceptances and one withdrawal.
      assert.equal(audits.length, 7);

      for (const audit of audits) {
        assert.equal(audit.outcome, "success");
        assert.ok(audit.requestId);

        const expectedActor =
          audit.action ===
            "seller.agreement.accepted"
            ? applicant
            : audit.action ===
                "seller.agreement.revision_created"
              ? author
              : publisher;

        assert.equal(
          audit.actorUserId?.toString(),
          expectedActor.toHexString(),
        );
      }

      await assert.rejects(
        SellerAgreementAcceptance.updateOne(
          { _id: receipt1.acceptanceId },
          { $set: { agreementVersion: 99 } },
        ).exec(),
        /append-only/,
      );

      await assert.rejects(
        SellerAgreementPublication.deleteOne({
          _id: publications[0]._id,
        }).exec(),
        /append-only/,
      );

      const finalApplication =
        await readApplication();

      assert.equal(finalApplication.status, "draft");

      assert.equal(
        finalApplication.sellerProfileId,
        null,
      );

      assert.equal(
        await SellerProfile.countDocuments({
          ownerUserId: applicant,
        }),
        0,
      );

      assert.equal(
        await AccessGrant.countDocuments({
          userId: applicant,
          role: "seller",
        }),
        0,
      );
    } finally {
      // Only unique synthetic fixtures are removed.
      await SellerAgreementAcceptance
        .collection.deleteMany({
          applicationId: application,
        });

      await SellerAgreementPublication
        .collection.deleteMany(scope);

      await SellerAgreementRevision
        .collection.deleteMany(scope);

      await SellerVerificationSubjectRevision
        .collection.deleteMany({
          applicationId: application,
        });

      await SellerApplication
        .collection.deleteMany({
          _id: application,
        });

      await AuditEvent.collection.deleteMany({
        actorUserId: { $in: users },
      });

      await AccessGrant.collection.deleteMany({
        userId: { $in: users },
      });

      await UserAccount.collection.deleteMany({
        _id: { $in: users },
      });
    }
  },
);

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});
