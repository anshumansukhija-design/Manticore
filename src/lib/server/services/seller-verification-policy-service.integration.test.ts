import assert from "node:assert/strict";
import { after, test } from "node:test";
import mongoose, { Types } from "mongoose";

import { UserAccount } from "../models/user-account";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";

import {
  SellerVerificationPolicyIdentity,
  SellerVerificationPolicyRevision,
} from "../models/seller-verification-policy";

import {
  appendSellerVerificationPolicyRevision,
  createPolicyManagementRepository,
} from "./seller-verification-policy-service";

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
  "candidate policies enforce database authorization, concurrency, history and atomic audit",
  async () => {
    assertSafeDatabase();

    const { connectToDatabase } = await import("../db");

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
    ]);

    const admin = new Types.ObjectId();
    const ordinary = new Types.ObjectId();
    const grantor = new Types.ObjectId();

    const adminId = admin.toHexString();

    const marketId =
      "test-market-" + new Types.ObjectId().toHexString();

    const rollbackMarket = marketId + "-rollback";

    const fixtureMarkets = [
      marketId,
      rollbackMarket,
    ];

    const fixtureUsers = [
      admin,
      ordinary,
      grantor,
    ];

    const action =
      "seller.verification.policy_revision_created";

    const auditFilter = {
      actorUserId: admin,
      action,
    };

    const repository =
      createPolicyManagementRepository();

    const dependencies = {
      repository,
      resolveUserId: async () => adminId,
    };

    const input = {
      marketId,
      sellerType: "business",
      expectedRevision: 0,
      changeReason: "Synthetic verification policy",
      requirements: [{
        requirementId: "test-evidence",
        requiresExpiry: true,
        maxAgeDays: 30,
      }],
    };

    const identityCount = () =>
      SellerVerificationPolicyIdentity.countDocuments({
        marketId: { $in: fixtureMarkets },
      });

    const revisionCount = () =>
      SellerVerificationPolicyRevision.countDocuments({
        marketId: { $in: fixtureMarkets },
      });

    const auditCount = () =>
      AuditEvent.countDocuments(auditFilter);

    try {
      await UserAccount.create(
        fixtureUsers.map(user => ({
          _id: user,
          email:
            user.toHexString() + "@example.test",
          status: "active",
        })),
      );

      // No administrator grant exists yet.
      assert.deepEqual(
        await appendSellerVerificationPolicyRevision(
          input,
          dependencies,
        ),
        { ok: false, code: "forbidden" },
      );

      assert.equal(await identityCount(), 0);
      assert.equal(await revisionCount(), 0);
      assert.equal(await auditCount(), 0);

      const grant = await AccessGrant.create({
        userId: admin,
        role: "admin",
        grantedBy: grantor,
      });

      assert.deepEqual(
        await appendSellerVerificationPolicyRevision(
          input,
          {
            repository,
            resolveUserId: async () =>
              ordinary.toHexString(),
          },
        ),
        { ok: false, code: "forbidden" },
      );

      await UserAccount.updateOne(
        { _id: admin },
        { $set: { status: "suspended" } },
      );

      assert.deepEqual(
        await appendSellerVerificationPolicyRevision(
          input,
          dependencies,
        ),
        { ok: false, code: "forbidden" },
      );

      await UserAccount.updateOne(
        { _id: admin },
        { $set: { status: "active" } },
      );

      // A failed audit must roll back the identity
      // and revision, not merely report an error.
      const failingDependencies = {
        ...dependencies,
        repository: {
          ...repository,
          appendAudit: async () => {
            throw new Error("Injected audit failure");
          },
        },
      };

      assert.deepEqual(
        await appendSellerVerificationPolicyRevision(
          {
            ...input,
            marketId: rollbackMarket,
          },
          failingDependencies,
        ),
        { ok: false, code: "unavailable" },
      );

      assert.equal(await identityCount(), 0);
      assert.equal(await revisionCount(), 0);
      assert.equal(await auditCount(), 0);

      // Competing initial creation requests.
      const creations = await Promise.all([
        appendSellerVerificationPolicyRevision(
          input,
          dependencies,
        ),
        appendSellerVerificationPolicyRevision(
          input,
          dependencies,
        ),
      ]);

      assert.equal(
        creations.filter(result => result.ok).length,
        1,
        JSON.stringify(creations),
      );

      assert.equal(
        creations.filter(result =>
          !result.ok && result.code === "conflict",
        ).length,
        1,
        JSON.stringify(creations),
      );

      const first = creations.find(
        result => result.ok,
      );

      assert.ok(first?.ok);

      assert.equal(first.policyRevision, 1);
      assert.equal(first.status, "candidate");

      assert.equal(await identityCount(), 1);
      assert.equal(await revisionCount(), 1);
      assert.equal(await auditCount(), 1);

      const initialRevision =
        await SellerVerificationPolicyRevision.findById(
          first.revisionId,
        );

      assert.ok(initialRevision);

      assert.equal(
        initialRevision.policyId.toString(),
        first.policyId,
      );

      assert.equal(
        initialRevision.createdBy.toString(),
        adminId,
      );

      assert.equal(
        initialRevision.requirements[0].maxAgeDays,
        30,
      );

      const nextInput = {
        ...input,
        expectedRevision: 1,
        changeReason: "Synthetic reverification update",
        requirements: [{
          requirementId: "test-evidence",
          requiresExpiry: true,
          maxAgeDays: 60,
        }],
      };

      // Failed append must preserve existing history.
      assert.deepEqual(
        await appendSellerVerificationPolicyRevision(
          nextInput,
          failingDependencies,
        ),
        { ok: false, code: "unavailable" },
      );

      assert.equal(await revisionCount(), 1);
      assert.equal(await auditCount(), 1);

      // Concurrent appends with the same expected revision.
      const updates = await Promise.all([
        appendSellerVerificationPolicyRevision(
          nextInput,
          dependencies,
        ),
        appendSellerVerificationPolicyRevision(
          nextInput,
          dependencies,
        ),
      ]);

      assert.equal(
        updates.filter(result => result.ok).length,
        1,
        JSON.stringify(updates),
      );

      assert.equal(
        updates.filter(result =>
          !result.ok && result.code === "conflict",
        ).length,
        1,
        JSON.stringify(updates),
      );

      const second = updates.find(
        result => result.ok,
      );

      assert.ok(second?.ok);
      assert.equal(second.policyRevision, 2);
      assert.equal(second.policyId, first.policyId);
      assert.equal(second.status, "candidate");

      assert.equal(await identityCount(), 1);
      assert.equal(await revisionCount(), 2);
      assert.equal(await auditCount(), 2);

      const history =
        await SellerVerificationPolicyRevision.find({
          policyId: first.policyId,
        }).sort({ policyRevision: 1 });

      assert.deepEqual(
        history.map(row => row.policyRevision),
        [1, 2],
      );

      assert.deepEqual(
        history.map(
          row => row.requirements[0].maxAgeDays,
        ),
        [30, 60],
      );

      // A stale request must not create revision three.
      assert.deepEqual(
        await appendSellerVerificationPolicyRevision(
          nextInput,
          dependencies,
        ),
        { ok: false, code: "conflict" },
      );

      const auditHistory = await AuditEvent.find(
        auditFilter,
      );

      assert.deepEqual(
        new Set(
          auditHistory.map(row => row.targetId),
        ),
        new Set([
          first.revisionId,
          second.revisionId,
        ]),
      );

      for (const row of auditHistory) {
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

      // The normal model interface cannot overwrite
      // or delete historical policy records.
      await assert.rejects(
        SellerVerificationPolicyRevision.updateOne(
          { _id: first.revisionId },
          { $set: { policyRevision: 99 } },
        ).exec(),
        /append-only/,
      );

      await assert.rejects(
        SellerVerificationPolicyRevision.deleteOne({
          _id: first.revisionId,
        }).exec(),
        /append-only/,
      );

      await assert.rejects(
        SellerVerificationPolicyIdentity.deleteOne({
          _id: first.policyId,
        }).exec(),
        /append-only/,
      );

      await assert.rejects(
        initialRevision.save(),
        /append-only/,
      );

      // A revoked administrator cannot append.
      grant.status = "revoked";
      grant.revokedBy = grantor;
      grant.revokedAt = new Date();

      await grant.save();

      assert.deepEqual(
        await appendSellerVerificationPolicyRevision(
          {
            ...nextInput,
            expectedRevision: 2,
          },
          dependencies,
        ),
        { ok: false, code: "forbidden" },
      );

      assert.equal(await identityCount(), 1);
      assert.equal(await revisionCount(), 2);
      assert.equal(await auditCount(), 2);

      // No policy revision is automatically published.
      for (const row of history) {
        const persisted = row.toObject();

        assert.equal(
          "published" in persisted,
          false,
        );

        assert.equal(
          "approvedBy" in persisted,
          false,
        );

        assert.equal(
          "effectiveAt" in persisted,
          false,
        );
      }
    } finally {
      // Cleanup is deliberately restricted to this
      // test's unique synthetic records.
      await AuditEvent.collection.deleteMany({
        actorUserId: { $in: fixtureUsers },
        action,
      });

      await SellerVerificationPolicyRevision.collection
        .deleteMany({
          marketId: { $in: fixtureMarkets },
        });

      await SellerVerificationPolicyIdentity.collection
        .deleteMany({
          marketId: { $in: fixtureMarkets },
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
