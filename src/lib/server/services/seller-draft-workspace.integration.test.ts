import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { after, test } from "node:test";
import mongoose, { Types } from "mongoose";

import { UserAccount } from "../models/user-account";
import { AccountSession } from "../models/account-session";
import { SellerProfile, Shop } from "../models/seller-shop";
import { AuditEvent } from "../models/audit-event";

import {
  registerBoundAccountSession,
} from "../auth/account-session-authority";

import {
  sellerDraftWorkspaceEnabled,
  provisionSellerDraftFixture,
  readSellerDraftWorkspace,
  changeSellerDraftWorkspace,
} from "./seller-draft-workspace";

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

test("private seller workspace preserves ownership, draft isolation and concurrency", async () => {
  const uri = new URL(process.env.MONGODB_URI ?? "");

  assert.equal(uri.protocol, "mongodb:");
  assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(uri.hostname));
  assert.equal(uri.pathname, "/manticore_test");

  if (!await sellerDraftWorkspaceEnabled()) {
    assert.notEqual(process.env.MANTICORE_REQUIRE_POSITIVE_SELLER_WORKSPACE, "1");

    assert.deepEqual(
      await readSellerDraftWorkspace({}),
      { ok: false, code: "disabled" },
    );

    assert.deepEqual(
      await changeSellerDraftWorkspace({
        action: "profile",
        displayName: "Fictional owner",
        expectedUpdatedAt: new Date().toISOString(),
      }),
      { ok: false, code: "disabled" },
    );

    return;
  }

  const { connectToDatabase } = await import("../db");
  await connectToDatabase();

  await Promise.all([
    UserAccount.init(),
    AccountSession.init(),
    SellerProfile.init(),
    Shop.init(),
    AuditEvent.init(),
  ]);

  const users = [new Types.ObjectId(), new Types.ObjectId()];
  const profiles: Types.ObjectId[] = [];

  try {
    await UserAccount.create(users.map(_id => ({
      _id,
      email: `${_id.toHexString()}@example.test`,
      status: "active",
    })));

    async function bind(user: Types.ObjectId) {
      const userId = user.toHexString();
      const sessionId = randomBytes(32).toString("hex");
      const epoch = await registerBoundAccountSession(userId, sessionId);

      assert.notEqual(epoch, null);

      return {
        resolveSession: async () => ({ userId, sessionId, epoch }),
      };
    }

    const owner = await bind(users[0]);
    const foreign = await bind(users[1]);

    assert.deepEqual(
      await readSellerDraftWorkspace({}, owner),
      { ok: false, code: "forbidden" },
    );

    for (const user of users) {
      profiles.push(new Types.ObjectId(
        await provisionSellerDraftFixture(user.toHexString()),
      ));
    }

    assert.equal(
      await provisionSellerDraftFixture(users[0].toHexString()),
      profiles[0].toHexString(),
    );

    const initial = await readSellerDraftWorkspace({}, owner);
    assert.ok(initial.ok);
    assert.equal(initial.shopCount, 0);

    const command = {
      action: "create",
      expectedUpdatedAt: initial.profile.updatedAt,
      name: "Fictional workshop",
      description: "Synthetic example",
    };

    assert.deepEqual(
      await changeSellerDraftWorkspace({ ...command, status: "active" }, owner),
      { ok: false, code: "invalid" },
    );

    const race = await Promise.all([
      changeSellerDraftWorkspace(command, owner),
      changeSellerDraftWorkspace(command, owner),
    ]);

    assert.equal(race.filter(result => result.ok).length, 1);

    const current = await readSellerDraftWorkspace({}, owner);
    assert.ok(current.ok);
    assert.equal(current.shopCount, 1);

    const shop = current.shops[0];

    const edit = {
      action: "edit",
      shopId: shop.id,
      expectedUpdatedAt: shop.updatedAt,
      name: "Updated fictional workshop",
      description: "Updated example",
    };

    assert.deepEqual(
      await changeSellerDraftWorkspace(edit, foreign),
      { ok: false, code: "forbidden" },
    );

    assert.ok((await changeSellerDraftWorkspace(edit, owner)).ok);

    assert.deepEqual(
      await changeSellerDraftWorkspace(edit, owner),
      { ok: false, code: "conflict" },
    );

    assert.ok((await changeSellerDraftWorkspace({
      ...command,
      name: "Another fictional shop",
      expectedUpdatedAt: current.profile.updatedAt,
    }, owner)).ok);

    const filtered = await readSellerDraftWorkspace({
      q: "Updated fictional",
    }, owner);

    assert.ok(filtered.ok);
    assert.equal(filtered.shopCount, 2);
    assert.equal(filtered.shops.length, 1);

    const other = await readSellerDraftWorkspace({}, foreign);
    assert.ok(other.ok);
    assert.equal(other.shopCount, 0);

    const all = await readSellerDraftWorkspace({}, owner);
    assert.ok(all.ok);

    assert.ok((await changeSellerDraftWorkspace({
      action: "profile",
      expectedUpdatedAt: all.profile.updatedAt,
      displayName: "Updated fictional owner",
    }, owner)).ok);

    assert.equal(
      await Shop.countDocuments({
        sellerId: profiles[0],
        status: "active",
      }),
      0,
    );

    const stored = await Shop.findById(shop.id).lean();
    assert.ok(stored);
    assert.equal(stored.syntheticWorkspace, true);

    const { getPublicShopBySlug } = await import("./public-catalogue");
    assert.equal(await getPublicShopBySlug(stored.slug), null);

    assert.equal(await AuditEvent.countDocuments({
      actorUserId: users[0],
      action: "seller.workspace.create",
    }), 2);

    // Simulate an authority writer advancing the existing account epoch.
    // Fixture-only mutation; the governed writer has independent race tests.
    await UserAccount.updateOne(
      { _id: users[0] },
      { $inc: { sessionEpoch: 1 } },
    );

    assert.deepEqual(
      await readSellerDraftWorkspace({}, owner),
      { ok: false, code: "forbidden" },
    );

    assert.deepEqual(
      await changeSellerDraftWorkspace(edit, owner),
      { ok: false, code: "forbidden" },
    );
  } finally {
    await Shop.collection.deleteMany({
      sellerId: { $in: profiles },
      syntheticWorkspace: true,
    });

    await SellerProfile.collection.deleteMany({
      ownerUserId: { $in: users },
      syntheticWorkspace: true,
    });

    await AuditEvent.collection.deleteMany({
      $or: [
        { actorUserId: { $in: users } },
        {
          action: "seller.workspace.provisioned",
          scopeId: { $in: users.map(user => user.toHexString()) },
        },
      ],
    });

    await AccountSession.collection.deleteMany({
      userId: { $in: users },
    });

    await UserAccount.collection.deleteMany({
      _id: { $in: users },
    });
  }
});
