import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { after, test } from "node:test";
import mongoose, { Types } from "mongoose";

import { UserAccount } from "../models/user-account";
import { AccountSession } from "../models/account-session";
import { SellerProfile, Shop } from "../models/seller-shop";
import { Listing, Product, ProductVariant } from "../models/catalogue";
import { AuditEvent } from "../models/audit-event";

import {
  registerBoundAccountSession,
} from "../auth/account-session-authority";

import {
  sellerDraftWorkspaceEnabled,
  provisionSellerDraftFixture,
  readSellerDraftWorkspace,
  readSellerDraftShop,
  createSellerListingDraft,
  changeSellerDraftWorkspace,
} from "./seller-draft-workspace";

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

test("private seller workspace preserves ownership, draft isolation and concurrency", async t => {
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

    const detail = await readSellerDraftShop({ shopId: shop.id }, owner);
    assert.ok(detail.ok);
    assert.deepEqual(detail.shop, shop);

    assert.deepEqual(
      await readSellerDraftShop({ shopId: shop.id }, foreign),
      { ok: false, code: "forbidden" },
    );

    assert.deepEqual(
      await readSellerDraftShop({ shopId: "invalid" }, owner),
      { ok: false, code: "invalid" },
    );

    assert.deepEqual(
      await readSellerDraftShop({
        shopId: shop.id, ownerUserId: users[0].toHexString(),
      }, owner),
      { ok: false, code: "invalid" },
    );


    await t.test("private listing creation enforces ownership, catalogue links and atomic audit", async () => {
      const productId = new Types.ObjectId();
      const otherProductId = new Types.ObjectId();
      const variantId = new Types.ObjectId();
      const draft = {
        productId: productId.toHexString(),
        sellerSku: "demo-01",
        priceMinor: 12500,
        currency: "inr",
        condition: "new",
      };
      const command = { shopId: shop.id, draft };

      try {
        await Product.create([productId, otherProductId].map(_id => ({
          _id,
          name: "Fictional catalogue item",
          slug: `fixture-${_id.toHexString()}`,
          categoryId: new Types.ObjectId(),
          status: "approved",
        })));
        await ProductVariant.create({
          _id: variantId,
          productId: otherProductId,
          label: "Small",
          variantKey: "small",
          attributes: [{ key: "size", value: "small" }],
          status: "approved",
        });

        assert.deepEqual(await createSellerListingDraft(command, foreign),
          { ok: false, code: "forbidden" });
        for (const patch of [
          { productId: new Types.ObjectId().toHexString() },
          { variantId: variantId.toHexString() },
          { currency: "ZZZ" },
        ]) {
          assert.deepEqual(await createSellerListingDraft({
            ...command, draft: { ...draft, ...patch },
          }, owner), { ok: false, code: "invalid" });
        }

        const failAudit = t.mock.method(AuditEvent, "create", async () => {
          throw new Error("Isolated listing audit failure");
        });
        try {
          assert.deepEqual(await createSellerListingDraft(command, owner),
            { ok: false, code: "unavailable" });
        } finally {
          failAudit.mock.restore();
        }
        assert.equal(await Listing.countDocuments({ shopId: shop.id }), 0);

        const created = await createSellerListingDraft(command, owner);
        assert.ok(created.ok);
        assert.equal(await Listing.countDocuments({
          _id: created.listingId, shopId: shop.id, sellerId: profiles[0],
          status: "draft", sellerSku: "DEMO-01", currency: "INR",
        }), 1);
        assert.deepEqual(await createSellerListingDraft(command, owner),
          { ok: false, code: "conflict" });
        assert.equal(await AuditEvent.countDocuments({
          action: "seller.workspace.listing.create", targetId: created.listingId,
        }), 1);

        const withVariant = await createSellerListingDraft({
          shopId: shop.id,
          draft: {
            ...draft, sellerSku: "demo-02",
            productId: otherProductId.toHexString(), variantId: variantId.toHexString(),
          },
        }, owner);
        assert.ok(withVariant.ok);

        const matches = await readSellerDraftShop({
          shopId: shop.id, query: "fictional catalogue item",
        }, owner);
        assert.ok(matches.ok);
        assert.ok(matches.catalogue.options.some(item => item.id === otherProductId.toHexString()));

        const variantQuery = { shopId: shop.id, product: otherProductId.toHexString(), query: "small" };
        const variants = await readSellerDraftShop(variantQuery, owner);
        assert.ok(variants.ok);
        assert.equal(variants.catalogue.product?.id, otherProductId.toHexString());
        assert.deepEqual(variants.catalogue.options.map(item => item.id), [variantId.toHexString()]);

        const differentProduct = await readSellerDraftShop({
          ...variantQuery, product: productId.toHexString(),
        }, owner);
        assert.ok(differentProduct.ok);
        assert.deepEqual(differentProduct.catalogue.options, []);
        assert.deepEqual(await readSellerDraftShop(variantQuery, foreign),
          { ok: false, code: "forbidden" });

        const refreshed = await readSellerDraftShop({ shopId: shop.id }, owner);
        assert.ok(refreshed.ok);
        assert.deepEqual(refreshed.recentDraftSkus, ["DEMO-02", "DEMO-01"]);

        assert.deepEqual(await readSellerDraftShop({ shopId: shop.id }, foreign),
          { ok: false, code: "forbidden" });
      } finally {
        await Listing.deleteMany({ shopId: shop.id });
        await ProductVariant.deleteOne({ _id: variantId });
        await Product.deleteMany({ _id: { $in: [productId, otherProductId] } });
      }
    });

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


    const failAudit = t.mock.method(
      AuditEvent, "create", async () => {
        throw new Error("Isolated shop audit failure");
      },
    );

    try {
      assert.deepEqual(
        await changeSellerDraftWorkspace(edit, owner),
        { ok: false, code: "unavailable" },
      );
    } finally {
      failAudit.mock.restore();
    }

    assert.deepEqual(
      await readSellerDraftShop({ shopId: shop.id }, owner),
      detail,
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


    // Public discovery must still deny fixture provenance
    // when a corrupt raw record falsely claims active status.
    const { listPublicShops } = await import("./public-catalogue");

    try {
      await SellerProfile.collection.updateOne(
        { _id: profiles[0] },
        { $set: { status: "approved" } },
      );

      await Shop.collection.updateOne(
        { _id: stored._id },
        { $set: { status: "active" } },
      );

      assert.equal(await getPublicShopBySlug(stored.slug), null);

      const publicPage = await listPublicShops({ query: stored.slug });
      assert.equal(publicPage.items.length, 0);
    } finally {
      await SellerProfile.collection.updateOne(
        { _id: profiles[0] },
        { $set: { status: "draft" } },
      );

      await Shop.collection.updateOne(
        { _id: stored._id },
        { $set: { status: "draft" } },
      );
    }

    // Add isolated pagination fixtures without altering
    // the earlier mutation audit assertions.
    await Shop.create(Array.from({ length: 23 }, (_, index) => {
      const _id = new Types.ObjectId();

      return {
        _id,
        sellerId: profiles[0],
        name: `Fictional pagination shop ${index}`,
        description: "Pagination test fixture",
        slug: `synthetic-workspace-${_id.toHexString()}`,
        status: "draft",
        syntheticWorkspace: true,
      };
    }));

    const firstPage = await readSellerDraftWorkspace({
      q: "Fictional pagination shop",
    }, owner);

    assert.ok(firstPage.ok);
    assert.equal(firstPage.shops.length, 20);
    assert.ok(firstPage.nextBefore);

    const nextPage = await readSellerDraftWorkspace({
      q: "Fictional pagination shop",
      before: firstPage.nextBefore,
    }, owner);

    assert.ok(nextPage.ok);
    assert.equal(nextPage.shops.length, 3);
    assert.equal(nextPage.nextBefore, null);

    assert.equal(new Set([
      ...firstPage.shops,
      ...nextPage.shops,
    ].map(row => row.id)).size, 23);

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

    assert.deepEqual(
      await readSellerDraftShop({ shopId: shop.id }, owner),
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
