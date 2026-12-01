import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test, after } from "node:test";
import mongoose, { Types } from "mongoose";
import { registerSessionAuthority, revokeSessionAuthority, transitionSessionAccountStatus } from "../auth/session-authority";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";
import { SellerProfile, Shop } from "../models/seller-shop";
import { SessionAuthority } from "../models/session-authority";
import { UserAccount } from "../models/user-account";
import { createSellerApplicationServiceRepository } from "./seller-application-service";
import { editOwnedDraftSellerProfile, editOwnedDraftShop, listManagedShops, readManagedShop, readOwnedSellerProfile, readSellerManagementOverview } from "./seller-shop-management";

after(async () => { if (mongoose.connection.readyState !== 0) await mongoose.disconnect(); });

test("seller management reads require current sessions, exact shop grants and approved bound sellers", async () => {
  const uri = new URL(process.env.MONGODB_URI ?? "");
  assert.ok(uri.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(uri.hostname) && uri.pathname === "/manticore_test");
  const repo = createSellerApplicationServiceRepository();
  await repo.connect();
  await Promise.all([SellerProfile, Shop, AccessGrant, AuditEvent, SessionAuthority, UserAccount].map(model => model.init()));
  const [owner, staff, foreign, admin, seller, otherSeller, legacy] = Array.from({ length: 7 }, () => new Types.ObjectId());
  const users = [owner, staff, foreign, admin];
  const sellers = [seller, otherSeller, legacy];
  const prefix = "mgmt-" + randomBytes(12).toString("hex");
  const shopIds = Array.from({ length: 24 }, () => new Types.ObjectId());
  const [first, second, foreignShop, legacyShop] = shopIds;
  const ownerId = owner.toHexString();
  const system = { kind: "system", purpose: "account_lifecycle" } as const;
  try {
    await UserAccount.create(users.map(id => ({ _id: id, email: id + "@example.test" })));
    const [sellerSession, staffSession, foreignSession, adminSession] = await Promise.all(users.map(async id => {
      const identity = { userId: id.toHexString(), sessionId: randomBytes(32).toString("hex") };
      assert.equal(await repo.runTransaction(session => registerSessionAuthority(
        identity.userId, identity.sessionId, new Date(Date.now() + 120000), session,
      )), true);
      return { ...identity, resolveSession: async () => identity };
    }));
    await SellerProfile.create([
      { _id: seller, displayName: "Synthetic owner", slug: prefix, ownerUserId: owner, status: "approved" },
      { _id: otherSeller, displayName: "Synthetic other", slug: prefix + "-other", ownerUserId: foreign, status: "approved" },
      { _id: legacy, displayName: "Synthetic legacy", slug: prefix + "-legacy", status: "approved" },
    ]);
    await Shop.create(shopIds.map((shopId, i) => ({
      _id: shopId, sellerId: i === 2 ? otherSeller : i === 3 ? legacy : seller,
      name: "Synthetic shop " + i, slug: prefix + "-" + i, status: "draft",
    })));
    await AccessGrant.create([
      ...shopIds.filter((_, i) => i !== 2).map(scopeId => ({ userId: owner, role: "seller", scopeId, grantedBy: admin })),
      { userId: staff, role: "seller", scopeId: first, grantedBy: admin },
      { userId: foreign, role: "seller", scopeId: foreignShop, grantedBy: admin },
      { userId: admin, role: "admin", grantedBy: owner },
    ]);
    const profile = await readOwnedSellerProfile(sellerSession);
    assert.ok(profile.ok);
    assert.equal(profile.profile?.profileId, seller.toHexString());
    assert.equal(profile.profile?.status, "approved");
    assert.deepEqual(await readOwnedSellerProfile(staffSession), { ok: true, profile: null });
    const shop = await readManagedShop(first.toHexString(), staffSession);
    assert.ok(shop.ok);
    assert.equal(shop.shop.shopId, first.toHexString());
    assert.equal(shop.shop.status, "draft");
    assert.ok(!JSON.stringify(shop).includes(ownerId));
    assert.ok(!JSON.stringify(shop).includes(seller.toHexString()));
    assert.deepEqual(Object.keys(shop.shop).sort(), ["description", "name", "shopId", "slug", "status", "updatedAt"]);
    assert.deepEqual(await readManagedShop(second.toHexString(), staffSession), { ok: false, code: "not_found" });
    assert.deepEqual(await readManagedShop(first.toHexString(), foreignSession), { ok: false, code: "not_found" });
    assert.deepEqual(await readManagedShop(first.toHexString(), adminSession), { ok: false, code: "not_found" });
    assert.deepEqual(await readManagedShop(foreignShop.toHexString(), sellerSession), { ok: false, code: "not_found" });
    assert.deepEqual(await readManagedShop(legacyShop.toHexString(), sellerSession), { ok: false, code: "not_found" });
    assert.deepEqual(await listManagedShops({ after: "invalid" }, sellerSession), { ok: false, code: "invalid" });
    const page1 = await listManagedShops({}, sellerSession);
    assert.ok(page1.ok && page1.nextCursor);
    const page2 = await listManagedShops({ after: page1.nextCursor }, sellerSession);
    assert.ok(page2.ok);
    assert.equal(page2.nextCursor, null);
    const ids = [...page1.shops, ...page2.shops].map(item => item.shopId);
    assert.equal(ids.length, 22);
    assert.equal(new Set(ids).size, 22);
    assert.ok(!ids.includes(legacyShop.toHexString()));
    assert.ok(!ids.includes(foreignShop.toHexString()));
    const staffList = await listManagedShops({}, staffSession);
    assert.ok(staffList.ok);
    assert.deepEqual(staffList.shops.map(item => item.shopId), [first.toHexString()]);
    let resolvedSessions = 0;
    const overview = await readSellerManagementOverview({}, {
      ...sellerSession,
      resolveSession: async () => { resolvedSessions++; return sellerSession; },
    });
    assert.ok(overview.ok);
    assert.equal(resolvedSessions, 1);
    assert.deepEqual(overview.profile, profile.profile);
    assert.deepEqual(overview.shops, page1.shops);
    assert.equal(overview.nextCursor, page1.nextCursor);
    const staffOverview = await readSellerManagementOverview({}, staffSession);
    assert.ok(staffOverview.ok);
    assert.equal(staffOverview.profile, null);
    assert.deepEqual(staffOverview.shops, staffList.shops);
    const otherOverview = await readSellerManagementOverview({}, foreignSession);
    assert.ok(otherOverview.ok);
    assert.equal(otherOverview.profile?.profileId, otherSeller.toHexString());
    assert.deepEqual(otherOverview.shops.map(item => item.shopId), [foreignShop.toHexString()]);
    assert.deepEqual(await readSellerManagementOverview({}, adminSession), { ok: true, profile: null, shops: [], nextCursor: null });
    assert.deepEqual(await readSellerManagementOverview({ after: ["invalid"] }, sellerSession), { ok: false, code: "invalid" });
    assert.deepEqual(await readSellerManagementOverview({}, { resolveSession: async () => null }), { ok: false, code: "unauthenticated" });
    await AccessGrant.updateOne({ userId: staff, scopeId: first }, { $set: { status: "revoked", revokedBy: admin, revokedAt: new Date() } });
    assert.deepEqual(await readManagedShop(first.toHexString(), staffSession), { ok: false, code: "not_found" });
    await SellerProfile.updateOne({ _id: seller }, { $set: { status: "suspended" } });
    assert.deepEqual(await readManagedShop(first.toHexString(), sellerSession), { ok: false, code: "not_found" });
    await SellerProfile.updateOne({ _id: seller }, { $set: { status: "approved" } });
    assert.equal(await repo.runTransaction(session => revokeSessionAuthority(
      sellerSession.userId, sellerSession.sessionId, system, session,
    )), true);
    assert.deepEqual(await listManagedShops({}, sellerSession), { ok: false, code: "forbidden" });
    assert.deepEqual(await readOwnedSellerProfile(sellerSession), { ok: false, code: "forbidden" });
    assert.deepEqual(await readSellerManagementOverview({}, sellerSession), { ok: false, code: "forbidden" });
    assert.equal(await repo.runTransaction(session => transitionSessionAccountStatus(
      foreignSession.userId, "active", "suspended", session,
    )), true);
    assert.deepEqual(await readManagedShop(foreignShop.toHexString(), foreignSession), { ok: false, code: "forbidden" });
  } finally {
    await AccessGrant.collection.deleteMany({ userId: { $in: users } });
    await Shop.collection.deleteMany({ _id: { $in: shopIds } });
    await SellerProfile.collection.deleteMany({ _id: { $in: sellers } });
    await AuditEvent.collection.deleteMany({ targetType: "session_authority", scopeId: { $in: users.map(id => id.toHexString()) } });
    await SessionAuthority.collection.deleteMany({ userId: { $in: users } });
    await UserAccount.collection.deleteMany({ _id: { $in: users } });
  }
});


test("draft profile and shop edits are owner scoped, conflict safe and transactional", async t => {
  const uri = new URL(process.env.MONGODB_URI ?? "");
  assert.ok(uri.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(uri.hostname) && uri.pathname === "/manticore_test");
  const repo = createSellerApplicationServiceRepository();
  await repo.connect();
  await Promise.all([SellerProfile, Shop, AccessGrant, AuditEvent, SessionAuthority, UserAccount].map(model => model.init()));
  const [owner, staff, admin, profileId, shopId] = Array.from({ length: 5 }, () => new Types.ObjectId());
  const users = [owner, staff, admin];
  const prefix = "edit-" + randomBytes(12).toString("hex");
  const targetIds = [profileId.toHexString(), shopId.toHexString()];
  try {
    await UserAccount.create(users.map(id => ({ _id: id, email: id + "@example.test" })));
    const [sellerSession, staffSession, adminSession] = await Promise.all(users.map(async id => {
      const identity = { userId: id.toHexString(), sessionId: randomBytes(32).toString("hex") };
      assert.equal(await repo.runTransaction(session => registerSessionAuthority(
        identity.userId, identity.sessionId, new Date(Date.now() + 120000), session,
      )), true);
      return { ...identity, resolveSession: async () => identity };
    }));
    const profile = await SellerProfile.create({ _id: profileId, ownerUserId: owner,
      displayName: "Synthetic draft", slug: prefix, status: "draft" });
    const profileCommand = { profileId: targetIds[0], expectedUpdatedAt: profile.updatedAt.toISOString(), displayName: "Revised draft" };
    assert.deepEqual(await editOwnedDraftSellerProfile({ ...profileCommand, status: "approved" }, sellerSession), { ok: false, code: "invalid" });
    assert.deepEqual(await editOwnedDraftSellerProfile(profileCommand, staffSession), { ok: false, code: "not_found" });
    const edited = await editOwnedDraftSellerProfile(profileCommand, sellerSession);
    assert.ok(edited.ok);
    assert.equal(edited.profile.displayName, "Revised draft");
    assert.equal(edited.profile.slug, prefix);
    assert.equal(edited.profile.status, "draft");
    assert.ok(edited.profile.updatedAt > profileCommand.expectedUpdatedAt);
    assert.deepEqual(await editOwnedDraftSellerProfile(profileCommand, sellerSession), { ok: false, code: "conflict" });
    await SellerProfile.updateOne({ _id: profileId }, { $set: { status: "approved" } });
    const parent = await SellerProfile.findById(profileId).orFail();
    assert.deepEqual(await editOwnedDraftSellerProfile({ ...profileCommand, expectedUpdatedAt: parent.updatedAt.toISOString() }, sellerSession), { ok: false, code: "conflict" });
    const shop = await Shop.create({ _id: shopId, sellerId: profileId, name: "Synthetic shop", slug: prefix + "-shop", status: "draft" });
    const command = { shopId: targetIds[1], expectedUpdatedAt: shop.updatedAt.toISOString(), name: "Revised shop", description: "Synthetic description" };
    assert.deepEqual(await editOwnedDraftShop(command, sellerSession), { ok: false, code: "not_found" });
    await AccessGrant.create([
      { userId: owner, role: "seller", scopeId: shopId, grantedBy: admin },
      { userId: staff, role: "seller", scopeId: shopId, grantedBy: admin },
      { userId: admin, role: "admin", grantedBy: owner },
    ]);
    assert.deepEqual(await editOwnedDraftShop(command, staffSession), { ok: false, code: "not_found" });
    assert.deepEqual(await editOwnedDraftShop(command, adminSession), { ok: false, code: "not_found" });
    assert.deepEqual(await editOwnedDraftShop({ ...command, sellerId: profileId.toHexString() }, sellerSession), { ok: false, code: "invalid" });
    const failure = t.mock.method(AuditEvent, "create", async () => { throw new Error("Synthetic audit failure"); });
    try {
      assert.deepEqual(await editOwnedDraftShop(command, sellerSession), { ok: false, code: "unavailable" });
      const rolledBack = await Shop.findById(shopId).orFail();
      assert.equal(rolledBack.name, shop.name);
      assert.equal(rolledBack.updatedAt.toISOString(), command.expectedUpdatedAt);
      assert.equal((await SellerProfile.findById(profileId).select("+managementWriteToken").orFail()).managementWriteToken, undefined);
    } finally { failure.mock.restore(); }
    const competing = await Promise.all([
      editOwnedDraftShop(command, sellerSession),
      editOwnedDraftShop({ ...command, name: "Competing shop" }, sellerSession),
    ]);
    assert.equal(competing.filter(result => result.ok).length, 1);
    assert.equal(competing.filter(result => !result.ok && result.code === "conflict").length, 1);
    const current = await Shop.findById(shopId).orFail();
    assert.equal(current.status, "draft");
    assert.equal(current.slug, shop.slug);
    assert.equal((await SellerProfile.findById(profileId).orFail()).updatedAt.toISOString(), parent.updatedAt.toISOString());
    const next = { ...command, expectedUpdatedAt: current.updatedAt.toISOString(), name: "Later edit" };
    let attempts = 0;
    const suspended = await editOwnedDraftShop(next, {
      ...sellerSession,
      repository: {
        ...repo,
        async runTransaction(work) {
          return repo.runTransaction(async session => {
            if (++attempts === 1) {
              await SellerProfile.findById(profileId).session(session).orFail();
              await SellerProfile.updateOne({ _id: profileId }, { $set: { status: "suspended" } });
            }
            return work(session);
          });
        },
      },
    });
    assert.deepEqual(suspended, { ok: false, code: "not_found" });
    assert.ok(attempts >= 2);
    assert.equal((await Shop.findById(shopId).orFail()).updatedAt.toISOString(), current.updatedAt.toISOString());
    await SellerProfile.updateOne({ _id: profileId }, { $set: { status: "approved" } });
    await Shop.updateOne({ _id: shopId }, { $set: { status: "active" } });
    const active = await Shop.findById(shopId).orFail();
    assert.deepEqual(await editOwnedDraftShop({ ...next, expectedUpdatedAt: active.updatedAt.toISOString() }, sellerSession), { ok: false, code: "conflict" });
    await AccessGrant.updateOne({ userId: owner, scopeId: shopId }, { $set: { status: "revoked", revokedBy: admin, revokedAt: new Date() } });
    assert.deepEqual(await editOwnedDraftShop(next, sellerSession), { ok: false, code: "not_found" });
    assert.equal(await repo.runTransaction(session => revokeSessionAuthority(
      sellerSession.userId, sellerSession.sessionId, { kind: "system", purpose: "account_lifecycle" }, session,
    )), true);
    assert.deepEqual(await editOwnedDraftShop(next, sellerSession), { ok: false, code: "forbidden" });
    assert.equal(await AuditEvent.countDocuments({ targetId: { $in: targetIds }, action: { $in: ["seller.profile.draft_edited", "seller.shop.draft_edited"] } }), 2);
  } finally {
    await AccessGrant.collection.deleteMany({ userId: { $in: users } });
    await Shop.collection.deleteOne({ _id: shopId });
    await SellerProfile.collection.deleteOne({ _id: profileId });
    await AuditEvent.collection.deleteMany({ $or: [{ targetId: { $in: targetIds }, targetType: { $in: ["shop", "seller_profile"] } }, { targetType: "session_authority", scopeId: { $in: users.map(id => id.toHexString()) } }] });
    await SessionAuthority.collection.deleteMany({ userId: { $in: users } });
    await UserAccount.collection.deleteMany({ _id: { $in: users } });
  }
});
