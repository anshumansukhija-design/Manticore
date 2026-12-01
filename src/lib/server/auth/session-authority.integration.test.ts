import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import test from "node:test";
import mongoose, { Types } from "mongoose";
import { AuditEvent } from "../models/audit-event";
import { SessionAuthority } from "../models/session-authority";
import { UserAccount } from "../models/user-account";
import { fenceActiveAccount } from "./transactional-authorization";
import { fenceSessionAuthority, hasSessionAuthority, registerSessionAuthority, revokeAllSessionAuthorities, revokeSessionAuthority, rotateSessionAuthority } from "./session-authority";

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
        assert.equal(await transact(revoker => revokeSessionAuthority(user, replacement, revoker)), true);
      }
      assert.equal(await fenceActiveAccount(user, session), "active");
      return fenceSessionAuthority(user, replacement, session);
    });
    assert.equal(allowed, false);
    assert.ok(attempts >= 2);
    assert.equal(await transact(session => revokeSessionAuthority(user, replacement, session)), false);
    await SessionAuthority.collection.updateOne({ userId: id, revokedAt: null }, { $set: { expiresAt: new Date(0) } });
    assert.equal(await hasSessionAuthority(user, second), false);
    assert.equal(await transact(session => fenceSessionAuthority(user, second, session)), false);
    assert.equal(await transact(session => registerSessionAuthority(user, live, expires, session)), true);
    assert.equal(await hasSessionAuthority(user, live), true);
    assert.equal(await transact(async session => {
      const count = await revokeAllSessionAuthorities(user, session);
      await UserAccount.updateOne({ _id: id }, { $set: { status: "suspended" } }, { session });
      return count;
    }), 2);
    await UserAccount.updateOne({ _id: id }, { $set: { status: "active" } });
    assert.equal(await hasSessionAuthority(user, second), false);
    assert.equal(await hasSessionAuthority(user, live), false);
    assert.equal(await transact(session => revokeAllSessionAuthorities(user, session)), 0);
    assert.equal(await AuditEvent.countDocuments({ actorUserId: id, targetType: "session_authority" }), 6);
    const records = await SessionAuthority.find({ userId: id }).select("+bindingHash").lean();
    assert.ok(records.every(record => ![first, replacement, second, aborted, live].includes(record.bindingHash)));
  } finally {
    await AuditEvent.collection.deleteMany({ actorUserId: id, targetType: "session_authority" });
    await SessionAuthority.collection.deleteMany({ userId: id });
    await UserAccount.collection.deleteOne({ _id: id });
    await mongoose.disconnect();
  }
});
