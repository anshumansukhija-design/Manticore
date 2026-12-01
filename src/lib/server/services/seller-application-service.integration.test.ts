import assert from "node:assert/strict";
import { test, after } from "node:test";
import mongoose, { Types } from "mongoose";
import { SellerApplication } from "../models/seller-application";
import { UserAccount } from "../models/user-account";
import { AuditEvent } from "../models/audit-event";
import { createSellerApplicationServiceRepository, submitSellerApplication } from "./seller-application-service";

test("seller submission transaction enforces ownership, stale tokens, concurrency and audit rollback", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "Integration test requires MONGODB_URI");
  const parsed = new URL(uri);
  assert.ok(parsed.protocol === "mongodb:" && ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) &&
    parsed.pathname === "/manticore_test", "Only loopback manticore_test is allowed");
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  await Promise.all([SellerApplication.init(), UserAccount.init(), AuditEvent.init()]);
  const owner = new Types.ObjectId(), foreign = new Types.ObjectId(), id = new Types.ObjectId();
  const target = id.toHexString();
  const repository = createSellerApplicationServiceRepository();
  const dependencies = { repository, resolveUserId: async () => owner.toHexString() };
  const read = () => SellerApplication.findById(id);
  const auditCount = () => AuditEvent.countDocuments({ targetType: "seller_application", targetId: target });
  try {
    await UserAccount.create([
      { _id: owner, email: owner.toHexString() + "@example.test", status: "active" },
      { _id: foreign, email: foreign.toHexString() + "@example.test", status: "active" },
    ]);
    const draft = await SellerApplication.create({
      _id: id, userId: owner, businessName: "Initial business", sellerType: "individual",
    });
    const input = { applicationId: target, expectedUpdatedAt: draft.updatedAt.toISOString(), businessName: "Updated business", sellerType: "business" };
    assert.deepEqual(await submitSellerApplication(input, { ...dependencies, resolveUserId: async () => foreign.toHexString() }),
      { ok: false, code: "not_found" });
    await UserAccount.updateOne({ _id: owner }, { $set: { status: "suspended" } });
    assert.deepEqual(await submitSellerApplication(input, dependencies), { ok: false, code: "forbidden" });
    await UserAccount.updateOne({ _id: owner }, { $set: { status: "active" } });
    const failure = await submitSellerApplication(input, {
      ...dependencies, repository: { ...repository, appendSubmissionAudit: async () => { throw new Error("Injected failure"); } },
    });
    assert.deepEqual(failure, { ok: false, code: "unavailable" });
    assert.equal((await read())?.status, "draft");
    assert.equal((await read())?.updatedAt.toISOString(), input.expectedUpdatedAt);
    assert.equal(await auditCount(), 0);
    const results = await Promise.all([submitSellerApplication(input, dependencies), submitSellerApplication(input, dependencies)]);
    assert.equal(results.filter((result) => result.ok).length, 1);
    assert.equal(results.filter((result) => !result.ok && result.code === "conflict").length, 1);
    const submitted = await read();
    assert.equal(submitted?.status, "submitted");
    assert.equal(submitted?.businessName, input.businessName);
    assert.equal(submitted?.applicationVersion, 1);
    assert.equal(await auditCount(), 1);
    assert.equal((await AuditEvent.findOne({ targetId: target }))?.actorUserId.toString(), owner.toHexString());
    // Simulate a later separately governed review transition to test resubmission and stale-token ABA denial.
    const reviewedAt = new Date(Math.max(Date.now(), submitted?.updatedAt.getTime() ?? 0 + 1));
    await SellerApplication.updateOne({ _id: id }, {
      $set: { status: "needsInformation", reviewedBy: foreign, reviewedAt, decisionNote: "More evidence required", updatedAt: reviewedAt },
    }, { timestamps: false });
    assert.deepEqual(await submitSellerApplication(input, dependencies), { ok: false, code: "conflict" });
    const resubmitted = await submitSellerApplication({ ...input, expectedUpdatedAt: reviewedAt.toISOString() }, dependencies);
    assert.equal(resubmitted.ok, true);
    const final = await read();
    assert.equal(final?.status, "submitted");
    assert.equal(final?.reviewedBy, null);
    assert.equal(final?.reviewedAt, null);
    assert.equal(final?.decisionNote, null);
    assert.equal(final?.sellerProfileId, null);
    assert.equal(final?.applicationVersion, 1);
    assert.equal(await auditCount(), 2);
  } finally {
    await AuditEvent.collection.deleteMany({ targetType: "seller_application", targetId: target });
    await SellerApplication.collection.deleteOne({ _id: id });
    await UserAccount.collection.deleteMany({ _id: { $in: [owner, foreign] } });
  }
});

after(async () => { if (mongoose.connection.readyState !== 0) await mongoose.disconnect(); });
