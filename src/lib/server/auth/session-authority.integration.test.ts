import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import test, { after } from "node:test";
import mongoose, { Types } from "mongoose";
import { AccessGrant } from "../models/access-grant";
import { AuthIdentity } from "../models/auth-identity";
import { AuditEvent } from "../models/audit-event";
import { SessionAuthority } from "../models/session-authority";
import { UserAccount } from "../models/user-account";
import { fenceActiveAccount } from "./transactional-authorization";
import { beginLinkedSessionAttempt, finishLinkedSessionAttempt, fenceSessionAuthority, hasSessionAuthority, registerSessionAuthority, revokeAllSessionAuthorities, revokeSessionAuthority, rotateSessionAuthority, transitionSessionAccountStatus } from "./session-authority";

test("session authority rotates, expires and revokes without accepting stale or foreign bindings", async () => {
  const uri = new URL(process.env.MONGODB_URI ?? "");
  assert.ok(uri.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(uri.hostname) && uri.pathname === "/manticore_test");
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  await Promise.all([SessionAuthority.init(), UserAccount.init(), AuditEvent.init()]);
  const id = new Types.ObjectId();
  const user = id.toHexString();
  const foreign = new Types.ObjectId().toHexString();
  const [first, replacement, second, aborted, live] = Array.from({ length: 5 }, () => randomBytes(32).toString("hex"));
  const expires = new Date(Date.now() + 120_000);
  const transact = mongoose.connection.transaction.bind(mongoose.connection);
  try {
    await UserAccount.create({ _id: id, email: user + "@example.test", status: "active" });
    assert.equal(await hasSessionAuthority(user, first), false);
    assert.equal(await transact(session => registerSessionAuthority(user, first, expires, session)), true);
    assert.equal(await hasSessionAuthority(foreign, first), false);
    assert.equal(await hasSessionAuthority(user, "malformed"), false);
    assert.equal(await transact(session => rotateSessionAuthority(user, first, replacement, session)), true);
    assert.equal(await hasSessionAuthority(user, first), false);
    assert.equal(await hasSessionAuthority(user, replacement), true);
    await assert.rejects(transact(session => registerSessionAuthority(user, first, expires, session)), { code: 11000 });
    assert.equal(await transact(session => registerSessionAuthority(user, second, expires, session)), true);
    await assert.rejects(transact(async session => {
      assert.equal(await registerSessionAuthority(user, aborted, expires, session), true);
      throw new Error("abort authority");
    }), /abort authority/);
    assert.equal(await hasSessionAuthority(user, aborted), false);

    let attempts = 0;
    const allowed = await transact(async session => {
      if (++attempts === 1) {
        await SessionAuthority.findOne({ userId: id }).session(session).orFail();
        assert.equal(await transact(revoker => revokeSessionAuthority(user, replacement, { kind: "system", purpose: "account_recovery" }, revoker)), true);
      }
      assert.equal(await fenceActiveAccount(user, session), "active");
      return fenceSessionAuthority(user, replacement, session);
    });
    assert.equal(allowed, false);
    assert.ok(attempts >= 2);
    assert.equal(await transact(session => revokeSessionAuthority(user, replacement, { kind: "system", purpose: "account_recovery" }, session)), false);
    await SessionAuthority.collection.updateOne({ userId: id, revokedAt: null }, { $set: { expiresAt: new Date(0) } });
    assert.equal(await hasSessionAuthority(user, second), false);
    assert.equal(await transact(session => fenceSessionAuthority(user, second, session)), false);
    assert.equal(await transact(session => registerSessionAuthority(user, live, expires, session)), true);
    assert.equal(await hasSessionAuthority(user, live), true);
    await assert.rejects(transact(async session => {
      assert.equal(await transitionSessionAccountStatus(user, "active", "suspended", session), true);
      throw new Error("abort lifecycle");
    }), /abort lifecycle/);
    assert.equal((await UserAccount.findById(id))?.status, "active");
    assert.equal(await hasSessionAuthority(user, live), true);
    assert.equal(await transact(session => transitionSessionAccountStatus(user, "active", "suspended", session)), true);
    assert.equal((await UserAccount.findById(id))?.status, "suspended");
    assert.equal(await transact(session => transitionSessionAccountStatus(user, "active", "closed", session)), false);
    assert.equal(await transact(session => transitionSessionAccountStatus(user, "suspended", "active", session)), true);
    assert.equal(await hasSessionAuthority(user, second), false);
    assert.equal(await hasSessionAuthority(user, live), false);
    assert.equal(await transact(session => revokeAllSessionAuthorities(user, { kind: "system", purpose: "account_lifecycle" }, session)), 0);
    assert.equal(await AuditEvent.countDocuments({ scopeId: user, targetType: "session_authority" }), 8);
    const systemEvent = await AuditEvent.findOne({ scopeId: user, action: "session.authority.revoked_all" }).orFail();
    assert.equal(systemEvent.actorType, "system");
    assert.equal(systemEvent.actorUserId, null);
    assert.equal(systemEvent.targetId, user);
    const records = await SessionAuthority.find({ userId: id }).select("+bindingHash").lean();
    assert.ok(records.every(record => ![first, replacement, second, aborted, live].includes(record.bindingHash)));
  } finally {
    await AuditEvent.collection.deleteMany({ scopeId: user, targetType: "session_authority" });
    await SessionAuthority.collection.deleteMany({ userId: id });
    await UserAccount.collection.deleteOne({ _id: id });
  }
});

test("cross-account revocation requires an active admin and attributes the actual actor", async () => {
  const uri = new URL(process.env.MONGODB_URI ?? "");
  assert.ok(uri.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(uri.hostname) && uri.pathname === "/manticore_test");
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  const [target, admin] = Array.from({ length: 2 }, () => new Types.ObjectId());
  const targetId = target.toHexString();
  const adminId = admin.toHexString();
  const binding = randomBytes(32).toString("hex");
  const adminBinding = randomBytes(32).toString("hex");
  const actor = { kind: "user", identity: { userId: adminId, sessionId: adminBinding } } as const;
  const transact = mongoose.connection.transaction.bind(mongoose.connection);
  try {
    await Promise.all([SessionAuthority.init(), AuditEvent.init(), AccessGrant.init(), UserAccount.init()]);
    await UserAccount.create([{ _id: target, email: targetId + "@example.test" }, { _id: admin, email: adminId + "@example.test" }]);
    const expiry = new Date(Date.now() + 120_000);
    assert.equal(await transact(session => registerSessionAuthority(targetId, binding, expiry, session)), true);
    assert.equal(await transact(session => registerSessionAuthority(adminId, adminBinding, expiry, session)), true);
    const deny = () => transact(session => revokeSessionAuthority(targetId, binding, actor, session));
    const token = (await UserAccount.findById(admin).select("+authorizationWriteToken"))?.authorizationWriteToken;
    await assert.rejects(deny(), /actor denied/);
    assert.equal((await UserAccount.findById(admin).select("+authorizationWriteToken"))?.authorizationWriteToken, token);
    assert.equal(await hasSessionAuthority(targetId, binding), true);
    await AccessGrant.create({ userId: admin, role: "admin", grantedBy: target });
    assert.equal(await deny(), true);
    assert.equal(await hasSessionAuthority(targetId, binding), false);
    const event = await AuditEvent.findOne({ action: "session.authority.revoked", scopeId: targetId }).orFail();
    assert.equal(event.actorType, "user");
    assert.equal(event.actorUserId.toString(), adminId);
    assert.notEqual(event.targetId, binding);
    assert.equal(event.scopeType, "affected_account");
  } finally {
    await AuditEvent.collection.deleteMany({ scopeId: { $in: [targetId, adminId] }, targetType: "session_authority" });
    await SessionAuthority.collection.deleteMany({ userId: { $in: [target, admin] } });
    await AccessGrant.collection.deleteMany({ userId: admin });
    await UserAccount.collection.deleteMany({ _id: { $in: [target, admin] } });
  }
});

after(async () => {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});


test("linked authentication attempts cannot issue authority after account-wide recovery", async () => {
  const uri = new URL(process.env.MONGODB_URI ?? "");
  assert.ok(uri.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(uri.hostname) && uri.pathname === "/manticore_test");
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  await AuthIdentity.init();
  const id = new Types.ObjectId();
  const userId = id.toHexString();
  const verified = { provider: "google", subject: "synthetic-" + userId } as const;
  const transact = mongoose.connection.transaction.bind(mongoose.connection);
  try {
    await UserAccount.create({ _id: id, email: userId + "@example.test" });
    await AuthIdentity.create({ userId: id, provider: verified.provider, providerAccountId: verified.subject });
    const preRecovery = await transact(session => beginLinkedSessionAttempt(userId, verified.provider, session));
    assert.ok(preRecovery);
    assert.equal(await transact(session => revokeAllSessionAuthorities(
      userId, { kind: "system", purpose: "account_recovery" }, session,
    )), 0);
    const expiry = new Date(Date.now() + 120000);
    assert.equal(await transact(session => finishLinkedSessionAttempt(preRecovery, verified, expiry, session)), null);
    assert.equal(await transact(session => finishLinkedSessionAttempt({}, verified, expiry, session)), null);
    const current = await transact(session => beginLinkedSessionAttempt(userId, verified.provider, session));
    assert.ok(current);
    assert.equal(await transact(session => finishLinkedSessionAttempt(current, { ...verified, subject: "foreign" }, expiry, session)), null);
    const issued = await transact(session => finishLinkedSessionAttempt(current, verified, expiry, session));
    assert.ok(issued);
    assert.equal(await hasSessionAuthority(userId, issued.binding), true);
    await assert.rejects(transact(session => finishLinkedSessionAttempt(current, verified, expiry, session)), { code: 11000 });
    assert.equal(await SessionAuthority.countDocuments({ userId }), 1);
  } finally {
    await AuditEvent.collection.deleteMany({ targetType: "session_authority", scopeId: userId });
    await SessionAuthority.collection.deleteMany({ userId: id });
    await AuthIdentity.collection.deleteMany({ userId: id });
    await UserAccount.collection.deleteOne({ _id: id });
  }
});
