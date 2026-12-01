import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test, after } from "node:test";
import mongoose, { Types } from "mongoose";
import { registerSessionAuthority, revokeSessionAuthority } from "../auth/session-authority";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";
import { Category } from "../models/category";
import { Listing, Product, ProductVariant } from "../models/catalogue";
import { SellerProfile, Shop } from "../models/seller-shop";
import { SessionAuthority } from "../models/session-authority";
import { UserAccount } from "../models/user-account";
import { createSellerApplicationServiceRepository } from "./seller-application-service";
import { createOwnedListingDraft, editOwnedListingDraft, listOwnedShopListings } from "./seller-listing-management";

after(async () => { if (mongoose.connection.readyState !== 0) await mongoose.disconnect(); });

test("listing drafts preserve shared catalogue identity and enforce owner/shop boundaries, CAS and audit", async t => {
  const uri = new URL(process.env.MONGODB_URI ?? "");
  assert.ok(uri.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(uri.hostname) && uri.pathname === "/manticore_test");
  const repo = createSellerApplicationServiceRepository();
  await repo.connect();
  await Promise.all([UserAccount, SessionAuthority, AccessGrant, AuditEvent, Category, Product, ProductVariant, SellerProfile, Shop, Listing].map(model => model.init()));
  const [owner, staff, foreign, admin, seller, otherSeller, shop, otherShop, secondShop, category, product, otherProduct, variant, wrongVariant] =
    Array.from({ length: 14 }, () => new Types.ObjectId());
  const users = [owner, staff, foreign, admin];
  const shops = [shop, otherShop, secondShop];
  const prefix = "listing-" + randomBytes(12).toString("hex");
  const shopId = shop.toHexString();
  const approve = async () => true;
  try {
    await UserAccount.create(users.map(id => ({ _id: id, email: id + "@example.test" })));
    const [sellerSession, staffSession, foreignSession, adminSession] = await Promise.all(users.map(async user => {
      const identity = { userId: user.toHexString(), sessionId: randomBytes(32).toString("hex") };
      assert.equal(await repo.runTransaction(session => registerSessionAuthority(
        identity.userId, identity.sessionId, new Date(Date.now() + 120000), session,
      )), true);
      return { ...identity, resolveSession: async () => identity };
    }));
    await SellerProfile.create([
      { _id: seller, ownerUserId: owner, displayName: "Synthetic seller", slug: prefix, status: "approved" },
      { _id: otherSeller, ownerUserId: foreign, displayName: "Other seller", slug: prefix + "-other", status: "approved" },
    ]);
    await Shop.create(shops.map((id, index) => ({ _id: id, sellerId: index === 1 ? otherSeller : seller,
      name: "Synthetic shop " + index, slug: prefix + "-shop-" + index, status: "draft" })));
    await AccessGrant.create([
      { userId: owner, role: "seller", scopeId: shop, grantedBy: admin },
      { userId: owner, role: "seller", scopeId: secondShop, grantedBy: admin },
      { userId: staff, role: "seller", scopeId: shop, grantedBy: admin },
      { userId: foreign, role: "seller", scopeId: otherShop, grantedBy: admin },
      { userId: admin, role: "admin", grantedBy: owner },
    ]);
    await Category.create({ _id: category, name: "Synthetic category", slug: prefix, isActive: true });
    await Product.create([
      { _id: product, name: "Shared product", slug: prefix, categoryId: category, status: "approved" },
      { _id: otherProduct, name: "Other product", slug: prefix + "-other", categoryId: category, status: "approved" },
    ]);
    await ProductVariant.create([
      { _id: variant, productId: product, label: "Small", variantKey: "small", attributes: [{ key: "size", value: "S" }], status: "approved" },
      { _id: wrongVariant, productId: otherProduct, label: "Small", variantKey: "small", attributes: [{ key: "size", value: "S" }], status: "approved" },
    ]);
    const command = { shopId, productId: product.toHexString(), variantId: variant.toHexString(),
      sellerSku: "SKU-1", priceMinor: 12345, currency: "INR", condition: "new" };
    const deps = { ...sellerSession, authorizeListingDraft: approve };
    assert.deepEqual(await createOwnedListingDraft(command, sellerSession), { ok: false, code: "forbidden" });
    for (const actor of [staffSession, foreignSession, adminSession]) {
      assert.deepEqual(await createOwnedListingDraft(command, { ...actor, authorizeListingDraft: approve }), { ok: false, code: "not_found" });
      assert.deepEqual(await listOwnedShopListings({ shopId }, actor), { ok: false, code: "not_found" });
    }
    assert.deepEqual(await createOwnedListingDraft({ ...command, status: "active" }, deps), { ok: false, code: "invalid" });
    assert.deepEqual(await createOwnedListingDraft({ ...command, priceMinor: 1.5 }, deps), { ok: false, code: "invalid" });
    assert.deepEqual(await createOwnedListingDraft({ ...command, variantId: wrongVariant.toHexString() }, deps), { ok: false, code: "conflict" });
    assert.deepEqual(await createOwnedListingDraft(command, { ...deps, authorizeListingDraft: async () => false }), { ok: false, code: "forbidden" });
    const failure = t.mock.method(AuditEvent, "create", async () => { throw new Error("Synthetic audit failure"); });
    try {
      assert.deepEqual(await createOwnedListingDraft(command, deps), { ok: false, code: "unavailable" });
      assert.equal(await Listing.countDocuments({ shopId }), 0);
      assert.equal((await Shop.findById(shop).select("+managementWriteToken").orFail()).managementWriteToken, undefined);
    } finally { failure.mock.restore(); }
    const created = await createOwnedListingDraft(command, deps);
    assert.ok(created.ok);
    assert.equal(created.listing.status, "draft");
    assert.equal(created.listing.priceMinor, command.priceMinor);
    assert.equal(created.listing.variantId, command.variantId);
    assert.deepEqual(await createOwnedListingDraft(command, deps), { ok: false, code: "conflict" });
    const listingId = created.listing.listingId;
    const edit = { shopId, listingId, expectedUpdatedAt: created.listing.updatedAt,
      sellerSku: "SKU-1", priceMinor: 13000, currency: "INR", condition: "new" };
    assert.deepEqual(await editOwnedListingDraft({ ...edit, shopId: secondShop.toHexString() }, deps), { ok: false, code: "not_found" });
    assert.deepEqual(await editOwnedListingDraft({ ...edit, productId: otherProduct.toHexString() }, deps), { ok: false, code: "invalid" });
    const race = await Promise.all([editOwnedListingDraft(edit, deps), editOwnedListingDraft({ ...edit, priceMinor: 14000 }, deps)]);
    assert.equal(race.filter(result => result.ok).length, 1);
    assert.equal(race.filter(result => !result.ok && result.code === "conflict").length, 1);
    const current = await Listing.findById(listingId).orFail();
    assert.equal(current.status, "draft");
    assert.equal(current.productId.toString(), command.productId);
    assert.equal(current.variantId.toString(), command.variantId);
    assert.equal((await Product.findById(product).orFail()).name, "Shared product");
    const next = { ...edit, expectedUpdatedAt: current.updatedAt.toISOString(), priceMinor: 15000 };
    const editFailure = t.mock.method(AuditEvent, "create", async () => { throw new Error("Synthetic edit audit failure"); });
    try {
      assert.deepEqual(await editOwnedListingDraft(next, deps), { ok: false, code: "unavailable" });
      assert.equal((await Listing.findById(listingId).orFail()).priceMinor, current.priceMinor);
    } finally { editFailure.mock.restore(); }
    await Listing.create(Array.from({ length: 21 }, (_, i) => ({
      shopId: shop, sellerId: seller, productId: product, variantId: variant, sellerSku: "PAGE-" + i,
      priceMinor: 100, currency: "INR", condition: "new", status: "draft",
    })));
    // A corrupted tenant link must not appear in a valid owner's page.
    await Listing.create({ shopId: shop, sellerId: otherSeller, productId: product, sellerSku: "CORRUPT",
      priceMinor: 100, currency: "INR", condition: "new", status: "draft" });
    const first = await listOwnedShopListings({ shopId }, sellerSession);
    assert.ok(first.ok && first.nextCursor);
    const second = await listOwnedShopListings({ shopId, after: first.nextCursor }, sellerSession);
    assert.ok(second.ok);
    assert.equal(second.nextCursor, null);
    const all = [...first.listings, ...second.listings];
    assert.equal(all.length, 22);
    assert.equal(new Set(all.map(item => item.listingId)).size, 22);
    assert.ok(all.every(item => item.sellerSku !== "CORRUPT"));
    assert.ok(all.every(item => !("sellerId" in item) && !("shopId" in item)));
    await Category.updateOne({ _id: category }, { $set: { isActive: false } });
    assert.deepEqual(await editOwnedListingDraft(next, deps), { ok: false, code: "conflict" });
    await Category.updateOne({ _id: category }, { $set: { isActive: true } });
    let attempts = 0;
    const suspended = await editOwnedListingDraft(next, {
      ...deps, repository: { ...repo, async runTransaction(work) {
        return repo.runTransaction(async session => {
          if (++attempts === 1) {
            await Shop.findById(shop).session(session).orFail();
            await Shop.updateOne({ _id: shop }, { $set: { status: "suspended" } });
          }
          return work(session);
        });
      } },
    });
    assert.deepEqual(suspended, { ok: false, code: "conflict" });
    assert.ok(attempts >= 1);
    assert.equal((await Listing.findById(listingId).orFail()).priceMinor, current.priceMinor);
    await Shop.updateOne({ _id: shop }, { $set: { status: "draft" } });
    await AccessGrant.updateOne({ userId: owner, scopeId: shop }, { $set: { status: "revoked", revokedBy: admin, revokedAt: new Date() } });
    assert.deepEqual(await editOwnedListingDraft(next, deps), { ok: false, code: "not_found" });
    assert.equal(await repo.runTransaction(session => revokeSessionAuthority(
      sellerSession.userId, sellerSession.sessionId, { kind: "system", purpose: "account_lifecycle" }, session,
    )), true);
    assert.deepEqual(await listOwnedShopListings({ shopId }, sellerSession), { ok: false, code: "forbidden" });
    assert.equal(await Listing.countDocuments({ shopId, status: "active" }), 0);
    assert.equal(await AuditEvent.countDocuments({ targetType: "listing", scopeId: shopId }), 2);
  } finally {
    await Listing.collection.deleteMany({ shopId: { $in: shops } });
    await ProductVariant.collection.deleteMany({ _id: { $in: [variant, wrongVariant] } });
    await Product.collection.deleteMany({ _id: { $in: [product, otherProduct] } });
    await Category.collection.deleteOne({ _id: category });
    await AccessGrant.collection.deleteMany({ userId: { $in: users } });
    await Shop.collection.deleteMany({ _id: { $in: shops } });
    await SellerProfile.collection.deleteMany({ _id: { $in: [seller, otherSeller] } });
    await AuditEvent.collection.deleteMany({ $or: [{ targetType: "listing", scopeId: shopId },
      { targetType: "session_authority", scopeId: { $in: users.map(id => id.toHexString()) } }] });
    await SessionAuthority.collection.deleteMany({ userId: { $in: users } });
    await UserAccount.collection.deleteMany({ _id: { $in: users } });
  }
});
