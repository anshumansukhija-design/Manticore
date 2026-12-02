import assert from "node:assert/strict";
import { after, test } from "node:test";

import mongoose, {
  Types,
  type ClientSession,
} from "mongoose";

import { UserAccount } from "../models/user-account";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";

import {
  SellerVerificationPolicyIdentity,
  SellerVerificationPolicyRevision,
  SellerVerificationPolicyPublication,
  SellerVerificationPolicyApproval,
  SellerVerificationPolicyApprovalRevocation,
} from "../models/seller-verification-policy";

import {
  appendSellerVerificationPolicyRevision,
  createPolicyManagementRepository,
} from "./seller-verification-policy-service";

import {
  changeSellerVerificationPublication,
  createPublicationRepository,
} from "./seller-verification-publication-service";

import {
  resolveEffectiveSellerVerificationPolicy,
} from "./seller-verification-effective-policy";

function assertSafeDatabase() {
  const uri = process.env.MONGODB_URI;

  assert.ok(
    uri,
    "Integration test requires MONGODB_URI",
  );

  const parsed = new URL(uri);

  assert.ok(
    parsed.protocol === "mongodb:" &&
      [
        "localhost",
        "127.0.0.1",
        "[::1]",
      ].includes(parsed.hostname) &&
      parsed.pathname === "/manticore_test",
    "Only loopback manticore_test is allowed",
  );
}

test(
  "publication and effective policy resolution enforce database history, rollback and scope",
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
      SellerVerificationPolicyIdentity.init(),
      SellerVerificationPolicyRevision.init(),
      SellerVerificationPolicyPublication.init(),
      SellerVerificationPolicyApproval.init(),
      SellerVerificationPolicyApprovalRevocation.init(),
    ]);

    const admin = new Types.ObjectId();
    const approver = new Types.ObjectId();
    const ordinary = new Types.ObjectId();

    const fixtureUsers = [
      admin,
      approver,
      ordinary,
    ];

    const adminId = admin.toHexString();

    const marketId =
      "test-pub-" +
      new Types.ObjectId().toHexString();

    const scope = {
      marketId,
      sellerType: "business",
    };

    const repository =
      createPublicationRepository();

    const managementRepository =
      createPolicyManagementRepository();

    const managementDeps = {
      repository: managementRepository,
      resolveUserId: async () => adminId,
    };

    const fixtureApprovalIds: Types.ObjectId[] = [];

    const auditActions = [
      "seller.verification.policy_revision_created",
      "seller.verification.policy_published",
      "seller.verification.policy_withdrawn",
    ];

    const publicationAuditActions = [
      "seller.verification.policy_published",
      "seller.verification.policy_withdrawn",
    ];

    const publicationCount = () =>
      SellerVerificationPolicyPublication
        .countDocuments({ marketId });

    const publicationAuditCount = () =>
      AuditEvent.countDocuments({
        actorUserId: admin,
        action: {
          $in: publicationAuditActions,
        },
      });

    try {
      await UserAccount.create(
        fixtureUsers.map(user => ({
          _id: user,
          email:
            user.toHexString() + "@example.test",
          status: "active",
        })),
      );

      const grant = await AccessGrant.create({
        userId: admin,
        role: "admin",
        grantedBy: approver,
      });

      const first =
        await appendSellerVerificationPolicyRevision({
          ...scope,
          expectedRevision: 0,
          changeReason: "Synthetic policy revision one",
          requirements: [{
            requirementId: "test-evidence",
            requiresExpiry: true,
            maxAgeDays: 30,
          }],
        }, managementDeps);

      assert.ok(first.ok, JSON.stringify(first));

      const second =
        await appendSellerVerificationPolicyRevision({
          ...scope,
          expectedRevision: 1,
          changeReason: "Synthetic policy revision two",
          requirements: [{
            requirementId: "test-evidence",
            requiresExpiry: true,
            maxAgeDays: 60,
          }],
        }, managementDeps);

      assert.ok(second.ok, JSON.stringify(second));

      assert.equal(second.policyRevision, 2);
      assert.equal(first.policyId, second.policyId);

      const approvedAt = new Date();

      const expiresAt = new Date(
        approvedAt.getTime() + 86_400_000,
      );

      const testNow = new Date(
        approvedAt.getTime() + 1000,
      );

      const approvalOneId = new Types.ObjectId();
      const approvalTwoId = new Types.ObjectId();

      fixtureApprovalIds.push(
        approvalOneId,
        approvalTwoId,
      );

      // Test-owned synthetic approval evidence.
      // This is NOT an operational approval service.
      await SellerVerificationPolicyApproval.create([
        {
          _id: approvalOneId,
          ...scope,
          policyId: first.policyId,
          policyRevision: 1,
          revisionId: first.revisionId,
          approvedBy: approver,
          governanceDecisionId: new Types.ObjectId(),
          approvedAt,
          expiresAt,
        },
        {
          _id: approvalTwoId,
          ...scope,
          policyId: first.policyId,
          policyRevision: 2,
          revisionId: second.revisionId,
          approvedBy: approver,
          governanceDecisionId: new Types.ObjectId(),
          approvedAt,
          expiresAt,
        },
      ]);

      const publishDeps = {
        repository,
        resolveUserId: async () => adminId,
        now: () => new Date(testNow),

        // Synthetic integration test adapter only.
        authorizeInTransaction: async (
          _input: unknown,
          session: ClientSession,
        ) => {
          assert.equal(
            session.inTransaction(),
            true,
          );

          return true;
        },
      };

      const resolveDeps = {
        repository,
        now: () => new Date(testNow),

        // Synthetic integration test adapter only.
        validateGovernance: async (
          _input: unknown,
          session: ClientSession,
        ) => {
          assert.equal(
            session.inTransaction(),
            true,
          );

          return true;
        },
      };

      const resolve = () =>
        resolveEffectiveSellerVerificationPolicy(
          scope,
          resolveDeps,
        );

      const publish = {
        ...scope,
        action: "publish",
        expectedSequence: 0,
        revisionId: first.revisionId,
        approvalRecordId:
          approvalOneId.toHexString(),
        reason: "Synthetic publication test",
      };

      // Candidates and approvals do not automatically
      // establish an effective policy.
      assert.deepEqual(
        await resolve(),
        { ok: false, code: "unpublished" },
      );

      assert.deepEqual(
        await changeSellerVerificationPublication(
          publish,
          {
            ...publishDeps,
            authorizeInTransaction: undefined,
          },
        ),
        {
          ok: false,
          code: "authorization_required",
        },
      );

      assert.deepEqual(
        await changeSellerVerificationPublication(
          publish,
          {
            ...publishDeps,
            resolveUserId: async () =>
              ordinary.toHexString(),
          },
        ),
        { ok: false, code: "forbidden" },
      );

      assert.equal(await publicationCount(), 0);
      assert.equal(await publicationAuditCount(), 0);

      // Roll back both real inserts when an error
      // occurs after the audit write.
      const failingDeps = {
        ...publishDeps,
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
        await changeSellerVerificationPublication(
          publish,
          failingDeps,
        ),
        { ok: false, code: "unavailable" },
      );

      assert.equal(await publicationCount(), 0);
      assert.equal(await publicationAuditCount(), 0);

      // Race two initial publication attempts.
      const competing = await Promise.all([
        changeSellerVerificationPublication(
          publish, publishDeps,
        ),
        changeSellerVerificationPublication(
          publish, publishDeps,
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

      const published = competing.find(
        result => result.ok,
      );

      assert.ok(published?.ok);

      assert.equal(
        published.publicationSequence,
        1,
      );

      assert.equal(await publicationCount(), 1);
      assert.equal(await publicationAuditCount(), 1);

      // Revision two exists, but revision one was
      // explicitly published.
      const effective = await resolve();

      assert.ok(
        effective.ok,
        JSON.stringify(effective),
      );

      assert.equal(
        effective.revisionId,
        first.revisionId,
      );

      assert.equal(
        effective.policy.policyRevision,
        1,
      );

      assert.equal(
        effective.policy.requirements[0].maxAgeDays,
        30,
      );

      assert.deepEqual(
        Object.keys(effective).sort(),
        [
          "ok",
          "policy",
          "revisionId",
          "publicationSequence",
          "evaluatedAt",
        ].sort(),
      );

      assert.deepEqual(
        await resolveEffectiveSellerVerificationPolicy(
          scope,
          {
            ...resolveDeps,
            validateGovernance: undefined,
          },
        ),
        {
          ok: false,
          code: "governance_required",
        },
      );

      assert.deepEqual(
        await resolveEffectiveSellerVerificationPolicy(
          scope,
          {
            ...resolveDeps,
            validateGovernance: async () => false,
          },
        ),
        {
          ok: false,
          code: "governance_denied",
        },
      );

      assert.deepEqual(
        await resolveEffectiveSellerVerificationPolicy(
          {
            ...scope,
            sellerType: "individual",
          },
          resolveDeps,
        ),
        { ok: false, code: "unpublished" },
      );

      assert.deepEqual(
        await resolveEffectiveSellerVerificationPolicy(
          scope,
          {
            ...resolveDeps,
            now: () => new Date(expiresAt),
          },
        ),
        { ok: false, code: "approval_invalid" },
      );

      const withdraw = {
        ...scope,
        action: "withdraw",
        expectedSequence: 1,
        reason: "Synthetic withdrawal test",
      };

      // Failed withdrawal cannot remove the active
      // publication or its historical audit.
      assert.deepEqual(
        await changeSellerVerificationPublication(
          withdraw,
          failingDeps,
        ),
        { ok: false, code: "unavailable" },
      );

      assert.equal(await publicationCount(), 1);
      assert.equal(await publicationAuditCount(), 1);
      assert.equal((await resolve()).ok, true);

      const withdrawn =
        await changeSellerVerificationPublication(
          withdraw,
          publishDeps,
        );

      assert.ok(
        withdrawn.ok,
        JSON.stringify(withdrawn),
      );

      assert.equal(
        withdrawn.publicationSequence,
        2,
      );

      assert.deepEqual(
        await resolve(),
        { ok: false, code: "withdrawn" },
      );

      assert.equal(await publicationCount(), 2);
      assert.equal(await publicationAuditCount(), 2);

      // An approval for revision one cannot authorize
      // publishing revision two.
      assert.deepEqual(
        await changeSellerVerificationPublication({
          ...publish,
          expectedSequence: 2,
          revisionId: second.revisionId,
        }, publishDeps),
        { ok: false, code: "approval_invalid" },
      );

      const republished =
        await changeSellerVerificationPublication({
          ...publish,
          expectedSequence: 2,
          revisionId: second.revisionId,
          approvalRecordId:
            approvalTwoId.toHexString(),
        }, publishDeps);

      assert.ok(
        republished.ok,
        JSON.stringify(republished),
      );

      assert.equal(
        republished.publicationSequence,
        3,
      );

      const updated = await resolve();

      assert.ok(updated.ok);

      assert.equal(
        updated.revisionId,
        second.revisionId,
      );

      assert.equal(
        updated.policy.requirements[0].maxAgeDays,
        60,
      );

      // Synthetic revocation fixture only.
      await SellerVerificationPolicyApprovalRevocation
        .create({
          approvalRecordId: approvalTwoId,
          revokedBy: approver,
          recordedAt: testNow,
          reasonCode: "approvalWithdrawn",
        });

      // Revocation must block resolution without
      // falling back to the older revision.
      assert.deepEqual(
        await resolve(),
        { ok: false, code: "approval_invalid" },
      );

      assert.equal(await publicationCount(), 3);
      assert.equal(await publicationAuditCount(), 3);

      const history =
        await SellerVerificationPolicyPublication
          .find({ marketId })
          .sort({ publicationSequence: 1 });

      assert.deepEqual(
        history.map(row => row.publicationSequence),
        [1, 2, 3],
      );

      assert.deepEqual(
        history.map(row => row.action),
        ["publish", "withdraw", "publish"],
      );

      assert.deepEqual(
        history.map(row => row.revisionId.toString()),
        [
          first.revisionId,
          first.revisionId,
          second.revisionId,
        ],
      );

      const audits = await AuditEvent.find({
        actorUserId: admin,
        action: { $in: publicationAuditActions },
      });

      assert.deepEqual(
        new Set(audits.map(row => row.targetId)),
        new Set([
          published.publicationId,
          withdrawn.publicationId,
          republished.publicationId,
        ]),
      );

      for (const row of audits) {
        assert.equal(
          row.actorUserId.toString(),
          adminId,
        );

        assert.equal(
          row.scopeId,
          first.policyId,
        );

        assert.equal(row.outcome, "success");
        assert.ok(row.requestId);
      }

      await assert.rejects(
        SellerVerificationPolicyPublication.updateOne(
          { _id: published.publicationId },
          { $set: { action: "withdraw" } },
        ).exec(),
        /append-only/,
      );

      await assert.rejects(
        SellerVerificationPolicyApprovalRevocation
          .deleteOne({
            approvalRecordId: approvalTwoId,
          }).exec(),
        /append-only/,
      );

      // A revoked administrator grant blocks the
      // next publication mutation.
      grant.status = "revoked";
      grant.revokedBy = approver;
      grant.revokedAt = new Date();

      await grant.save();

      assert.deepEqual(
        await changeSellerVerificationPublication({
          ...withdraw,
          expectedSequence: 3,
        }, publishDeps),
        { ok: false, code: "forbidden" },
      );

      assert.equal(await publicationCount(), 3);
      assert.equal(await publicationAuditCount(), 3);

    } finally {
      // Delete only this test's uniquely owned fixtures.
      await SellerVerificationPolicyApprovalRevocation
        .collection.deleteMany({
          approvalRecordId: {
            $in: fixtureApprovalIds,
          },
        });

      await AuditEvent.collection.deleteMany({
        actorUserId: { $in: fixtureUsers },
        action: { $in: auditActions },
      });

      await SellerVerificationPolicyPublication
        .collection.deleteMany({ marketId });

      await SellerVerificationPolicyApproval
        .collection.deleteMany({ marketId });

      await SellerVerificationPolicyRevision
        .collection.deleteMany({ marketId });

      await SellerVerificationPolicyIdentity
        .collection.deleteMany({ marketId });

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
