import assert from "node:assert/strict";
import { after, test } from "node:test";

import mongoose, {
  Types,
  type ClientSession,
} from "mongoose";

import { UserAccount } from "../models/user-account";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";
import { SellerApplication } from "../models/seller-application";

import {
  SellerVerificationSubjectRevision,
} from "../models/seller-verification-subject";

import {
  editSellerApplicationDraft,
  submitSellerApplication,
  startSellerApplicationReview,
  decideSellerApplicationReview,
} from "./seller-application-service";

import {
  ensureSellerVerificationSubject,
  createSubjectRepository,
} from "./seller-verification-subject-service";

import {
  evaluateSellerVerificationRequirements,
} from "../auth/seller-verification-policy";

function assertSafeDatabase() {
  const uri = process.env.MONGODB_URI;

  assert.ok(
    uri,
    "Integration test requires MONGODB_URI",
  );

  const parsed = new URL(uri);

  assert.ok(
    parsed.protocol === "mongodb:" &&
      ["localhost", "127.0.0.1", "[::1]"]
        .includes(parsed.hostname) &&
      parsed.pathname === "/manticore_test",
    "Only loopback manticore_test is allowed",
  );
}

test(
  "verification subject transactions preserve identity revisions, ownership, history and audit",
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
      SellerVerificationSubjectRevision.init(),
    ]);

    const owner = new Types.ObjectId();
    const foreign = new Types.ObjectId();
    const reviewer = new Types.ObjectId();
    const legacyOwner = new Types.ObjectId();

    const fixtureUsers = [
      owner,
      foreign,
      reviewer,
      legacyOwner,
    ];

    const application = new Types.ObjectId();
    const legacyApplication = new Types.ObjectId();

    const applicationId =
      application.toHexString();

    const ownerId = owner.toHexString();

    const reviewerId =
      reviewer.toHexString();

    const marketId =
      "test-subject-" +
      new Types.ObjectId().toHexString();

    const repository =
      createSubjectRepository();

    const applicantDeps = {
      resolveUserId: async () => ownerId,
    };

    const adminDeps = {
      resolveUserId: async () => reviewerId,
    };

    const deps = {
      repository,
      ...applicantDeps,

      // Test-only synthetic authorization.
      authorizeMarket: async (
        _scope: unknown,
        session: ClientSession,
      ) => {
        assert.equal(
          session.inTransaction(),
          true,
        );

        return true;
      },
    };

    const read = async () => {
      const row =
        await SellerApplication.findById(
          application,
        );

      assert.ok(row);

      return row;
    };

    const command = async (
      requestedMarket = marketId,
    ) => {
      const row = await read();

      return {
        applicationId,
        marketId: requestedMarket,
        expectedSubjectRevision:
          row.verificationSubjectRevision,
        expectedUpdatedAt:
          row.updatedAt.toISOString(),
      };
    };

    const subjectCount = () =>
      SellerVerificationSubjectRevision
        .countDocuments({ applicationId });

    const subjectAuditFilter = {
      actorUserId: owner,
      action:
        "seller.verification.subject_revision_created",
      scopeType: "seller_application",
      scopeId: applicationId,
    };

    const subjectAuditCount = () =>
      AuditEvent.countDocuments(
        subjectAuditFilter,
      );

    try {
      await UserAccount.create(
        fixtureUsers.map(user => ({
          _id: user,
          email:
            user.toHexString() + "@example.test",
          status: "active",
        })),
      );

      await AccessGrant.create({
        userId: reviewer,
        role: "admin",
        grantedBy: owner,
      });

      await SellerApplication.create({
        _id: application,
        userId: owner,
        businessName: "Synthetic Business",
        sellerType: "business",
      });

      const initial = await read();

      assert.equal(initial.identityRevision, 1);
      assert.equal(
        initial.verificationSubjectRevision,
        0,
      );

      const create = await command();

      assert.deepEqual(
        await ensureSellerVerificationSubject(
          create,
          {
            ...deps,
            authorizeMarket: undefined,
          },
        ),
        {
          ok: false,
          code: "market_authorization_required",
        },
      );

      assert.deepEqual(
        await ensureSellerVerificationSubject(
          create,
          {
            ...deps,
            resolveUserId: async () =>
              foreign.toHexString(),
          },
        ),
        { ok: false, code: "not_found" },
      );

      assert.deepEqual(
        await ensureSellerVerificationSubject(
          create,
          {
            ...deps,
            authorizeMarket: async () => false,
          },
        ),
        { ok: false, code: "market_denied" },
      );

      await UserAccount.updateOne(
        { _id: owner },
        { $set: { status: "suspended" } },
      );

      assert.deepEqual(
        await ensureSellerVerificationSubject(
          create, deps,
        ),
        { ok: false, code: "forbidden" },
      );

      await UserAccount.updateOne(
        { _id: owner },
        { $set: { status: "active" } },
      );

      assert.equal(await subjectCount(), 0);
      assert.equal(await subjectAuditCount(), 0);

      // Force an error after the real audit write.
      // The pointer, subject and audit must all roll back.
      const failingDeps = {
        ...deps,

        repository: {
          ...repository,

          appendAudit: async (
            ...args: Parameters<
              typeof repository.appendAudit
            >
          ) => {
            await repository.appendAudit(...args);

            throw new Error(
              "Injected post-audit transaction failure",
            );
          },
        },
      };

      assert.deepEqual(
        await ensureSellerVerificationSubject(
          create,
          failingDeps,
        ),
        { ok: false, code: "unavailable" },
      );

      assert.equal(
        (await read()).verificationSubjectRevision,
        0,
      );

      assert.equal(await subjectCount(), 0);
      assert.equal(await subjectAuditCount(), 0);

      // Two competing attempts for the initial subject.
      const competing = await Promise.all([
        ensureSellerVerificationSubject(
          create, deps,
        ),
        ensureSellerVerificationSubject(
          create, deps,
        ),
      ]);

      assert.equal(
        competing.filter(result => result.ok).length,
        1,
        JSON.stringify(competing),
      );

      assert.equal(
        competing.filter(result =>
          !result.ok && result.code === "conflict",
        ).length,
        1,
        JSON.stringify(competing),
      );

      const first = competing.find(
        result => result.ok,
      );

      assert.ok(first?.ok);
      assert.equal(first.disposition, "created");
      assert.equal(first.subject.subjectRevision, 1);

      assert.equal(await subjectCount(), 1);
      assert.equal(await subjectAuditCount(), 1);

      assert.equal(
        (await read()).verificationSubjectRevision,
        1,
      );

      assert.equal(
        (await read()).updatedAt.toISOString(),
        create.expectedUpdatedAt,
      );

      // Reusing a subject must not produce another
      // subject or audit record.
      const reused =
        await ensureSellerVerificationSubject(
          await command(),
          deps,
        );

      assert.ok(reused.ok);
      assert.equal(reused.disposition, "reused");
      assert.equal(reused.subject.subjectRevision, 1);
      assert.equal(await subjectCount(), 1);
      assert.equal(await subjectAuditCount(), 1);

      // Saving the same identity may change updatedAt,
      // but must not increment identityRevision.
      const same = await editSellerApplicationDraft({
        applicationId,
        expectedUpdatedAt:
          (await read()).updatedAt.toISOString(),
        businessName: "Synthetic Business",
        sellerType: "business",
      }, applicantDeps);

      assert.ok(same.ok, JSON.stringify(same));

      assert.equal(
        (await read()).identityRevision,
        1,
      );

      const afterSave =
        await ensureSellerVerificationSubject(
          await command(),
          deps,
        );

      assert.ok(afterSave.ok);
      assert.equal(afterSave.disposition, "reused");
      assert.equal(afterSave.subject.subjectRevision, 1);

      // A real business-name change invalidates the
      // previous subject, even with unchanged seller type.
      const changed =
        await editSellerApplicationDraft({
          applicationId,
          expectedUpdatedAt:
            (await read()).updatedAt.toISOString(),
          businessName: "Updated Synthetic Business",
          sellerType: "business",
        }, applicantDeps);

      assert.ok(changed.ok, JSON.stringify(changed));

      assert.equal(
        (await read()).identityRevision,
        2,
      );

      const replacement =
        await ensureSellerVerificationSubject(
          await command(),
          deps,
        );

      assert.ok(
        replacement.ok,
        JSON.stringify(replacement),
      );

      assert.equal(replacement.disposition, "created");
      assert.equal(
        replacement.subject.subjectRevision,
        2,
      );

      assert.equal(await subjectCount(), 2);
      assert.equal(await subjectAuditCount(), 2);

      // Historical accepted evidence cannot satisfy
      // the replacement subject.
      const policyId =
        new Types.ObjectId().toHexString();

      const policy = {
        policyId,
        policyRevision: 1,
        marketId,
        sellerType: "business",

        requirements: [{
          requirementId: "test-evidence",
          requiresExpiry: false,
          maxAgeDays: null,
        }],
      };

      const now = new Date().toISOString();

      assert.deepEqual(
        evaluateSellerVerificationRequirements({
          policy,
          subject: replacement.subject,

          evidence: [{
            evidenceId:
              new Types.ObjectId().toHexString(),
            applicationId,
            applicationVersion: 1,
            subjectRevision: 1,
            policyId,
            policyRevision: 1,
            requirementId: "test-evidence",
            status: "accepted",
            reviewedAt: now,
            expiresAt: null,
            reviewRecordId:
              new Types.ObjectId().toHexString(),
          }],

          evaluatedAt: now,
        }),
        {
          ok: false,
          code: "evidence_mismatch",
        },
      );

      // Submission with the same identity must
      // preserve identityRevision.
      const submitted =
        await submitSellerApplication({
          applicationId,
          expectedUpdatedAt:
            (await read()).updatedAt.toISOString(),
          businessName: "Updated Synthetic Business",
          sellerType: "business",
        }, applicantDeps);

      assert.ok(
        submitted.ok,
        JSON.stringify(submitted),
      );

      assert.equal(
        (await read()).identityRevision,
        2,
      );

      assert.deepEqual(
        await ensureSellerVerificationSubject(
          await command(), deps,
        ),
        { ok: false, code: "conflict" },
      );

      async function requestInformation() {
        const started =
          await startSellerApplicationReview({
            applicationId,
            expectedUpdatedAt:
              (await read()).updatedAt.toISOString(),
          }, adminDeps);

        assert.ok(
          started.ok,
          JSON.stringify(started),
        );

        const requested =
          await decideSellerApplicationReview({
            applicationId,
            expectedUpdatedAt: started.updatedAt,
            decision: "needsInformation",
            feedbackCodes: ["sellerTypeCorrection"],
            decisionNote:
              "Synthetic verification correction request",
          }, adminDeps);

        assert.ok(
          requested.ok,
          JSON.stringify(requested),
        );
      }

      await requestInformation();

      assert.equal(
        (await read()).identityRevision,
        2,
      );

      // Review status and timestamp changes do
      // not force a new verification subject.
      const afterReview =
        await ensureSellerVerificationSubject(
          await command(), deps,
        );

      assert.ok(afterReview.ok);
      assert.equal(afterReview.disposition, "reused");
      assert.equal(afterReview.subject.subjectRevision, 2);

      // Changing the seller type during resubmission
      // must increment the identity revision.
      const resubmitted =
        await submitSellerApplication({
          applicationId,
          expectedUpdatedAt:
            (await read()).updatedAt.toISOString(),
          businessName: "Updated Synthetic Business",
          sellerType: "individual",
        }, applicantDeps);

      assert.ok(
        resubmitted.ok,
        JSON.stringify(resubmitted),
      );

      assert.equal(
        (await read()).identityRevision,
        3,
      );

      await requestInformation();

      const third =
        await ensureSellerVerificationSubject(
          await command(), deps,
        );

      assert.ok(third.ok, JSON.stringify(third));

      assert.equal(third.disposition, "created");
      assert.equal(third.subject.subjectRevision, 3);
      assert.equal(third.subject.sellerType, "individual");

      // Authorized market changes create another
      // subject without altering application identity.
      const anotherMarket = marketId + "-other";

      const fourth =
        await ensureSellerVerificationSubject(
          await command(anotherMarket),
          deps,
        );

      assert.ok(fourth.ok, JSON.stringify(fourth));

      assert.equal(fourth.disposition, "created");
      assert.equal(fourth.subject.subjectRevision, 4);
      assert.equal(fourth.subject.marketId, anotherMarket);

      assert.equal(
        (await read()).identityRevision,
        3,
      );

      assert.equal(
        (await read()).verificationSubjectRevision,
        4,
      );

      assert.equal(await subjectCount(), 4);
      assert.equal(await subjectAuditCount(), 4);

      const history =
        await SellerVerificationSubjectRevision
          .find({ applicationId })
          .sort({ subjectRevision: 1 });

      assert.deepEqual(
        history.map(row => row.subjectRevision),
        [1, 2, 3, 4],
      );

      assert.deepEqual(
        history.map(row => row.sourceIdentityRevision),
        [1, 2, 3, 3],
      );

      assert.deepEqual(
        history.map(row => row.sellerType),
        [
          "business",
          "business",
          "individual",
          "individual",
        ],
      );

      assert.deepEqual(
        history.map(row => row.marketId),
        [
          marketId,
          marketId,
          marketId,
          anotherMarket,
        ],
      );

      const audits = await AuditEvent.find(
        subjectAuditFilter,
      );

      assert.deepEqual(
        new Set(
          audits.map(row => row.targetId.toString()),
        ),
        new Set(
          history.map(row => row._id.toString()),
        ),
      );

      for (const row of audits) {
        assert.equal(row.outcome, "success");
        assert.ok(row.requestId);
      }

      await assert.rejects(
        SellerVerificationSubjectRevision.updateOne(
          { _id: history[0]._id },
          { $set: { sourceIdentityRevision: 99 } },
        ).exec(),
        /append-only/,
      );

      await assert.rejects(
        SellerVerificationSubjectRevision.deleteOne(
          { _id: history[0]._id },
        ).exec(),
        /append-only/,
      );

      // No seller profile or seller access is created.
      assert.equal(
        (await read()).sellerProfileId,
        null,
      );

      assert.equal(
        await AccessGrant.countDocuments({
          userId: owner,
          role: "seller",
        }),
        0,
      );

      // Legacy compatibility:
      // simulate a pre-revision application without
      // either newly introduced numeric field.
      const legacy = await SellerApplication.create({
        _id: legacyApplication,
        userId: legacyOwner,
        businessName: "Legacy Synthetic Business",
        sellerType: "business",
      });

      // Test-owned fixture only.
      await SellerApplication.collection.updateOne(
        { _id: legacyApplication },
        {
          $unset: {
            identityRevision: "",
            verificationSubjectRevision: "",
          },
        },
      );

      const initialized =
        await ensureSellerVerificationSubject({
          applicationId:
            legacyApplication.toHexString(),
          marketId,
          expectedSubjectRevision: 0,
          expectedUpdatedAt:
            legacy.updatedAt.toISOString(),
        }, {
          ...deps,
          resolveUserId: async () =>
            legacyOwner.toHexString(),
        });

      assert.ok(
        initialized.ok,
        JSON.stringify(initialized),
      );

      assert.equal(
        initialized.subject.subjectRevision,
        1,
      );

      const storedLegacy =
        await SellerApplication.collection.findOne({
          _id: legacyApplication,
        });

      assert.equal(
        storedLegacy?.identityRevision,
        1,
      );

      assert.equal(
        storedLegacy?.verificationSubjectRevision,
        1,
      );
    } finally {
      // Clean only uniquely identified test records.
      await AuditEvent.collection.deleteMany({
        actorUserId: { $in: fixtureUsers },
        $or: [
          {
            targetType: "seller_application",
            targetId: {
              $in: [
                applicationId,
                legacyApplication.toHexString(),
              ],
            },
          },
          {
            scopeType: "seller_application",
            scopeId: {
              $in: [
                applicationId,
                legacyApplication.toHexString(),
              ],
            },
          },
        ],
      });

      await SellerVerificationSubjectRevision
        .collection.deleteMany({
          applicationId: {
            $in: [
              application,
              legacyApplication,
            ],
          },
        });

      await SellerApplication.collection.deleteMany({
        _id: {
          $in: [
            application,
            legacyApplication,
          ],
        },
      });

      await AccessGrant.collection.deleteMany({
        userId: { $in: fixtureUsers },
      });

      await UserAccount.collection.deleteMany({
        _id: { $in: fixtureUsers },
      });
    }
  },
);

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});
