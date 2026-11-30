import assert from "node:assert/strict";
import { after, test } from "node:test";
import mongoose, { Types } from "mongoose";
import { connectToDatabase } from "../db";
import { AUTH_METHOD_IDS, AuthMethodSettings } from "../models/auth-method-settings";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";
import { AuthIdentity } from "../models/auth-identity";
import { UserAccount } from "../models/user-account";
import {
  bootstrapFirstAdmin,
  createFirstAdminBootstrapRepository,
} from "./first-admin-bootstrap-service";
import type { AuthMethodReadiness } from "../auth/auth-method-readiness";

function assertSafeTestDatabase(uri: string): void {
  let parsed: URL;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("Integration test requires a valid MongoDB URI");
  }
  if (
    parsed.protocol !== "mongodb:" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) ||
    parsed.pathname !== "/manticore_test"
  ) {
    throw new Error("Integration test is restricted to loopback MongoDB and manticore_test");
  }
}

const readyCatalogue: AuthMethodReadiness[] = AUTH_METHOD_IDS.map((methodId) => ({
  methodId,
  credentialsPresent: true,
  missingEnvironment: [],
  integrationAvailable: true,
  canEnable: true,
  blockers: [],
}));

test("first-admin grant, OAuth method and audit commit or abort together in MongoDB", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "MONGODB_URI must be set for the integration test");
  assertSafeTestDatabase(uri);
  await connectToDatabase();
  await Promise.all([
    AuthMethodSettings.init(),
    AccessGrant.init(),
    AuditEvent.init(),
    AuthIdentity.init(),
    UserAccount.init(),
  ]);

  const firstOwnerId = new Types.ObjectId();
  const secondOwnerId = new Types.ObjectId();
  const raceOwnerId = new Types.ObjectId();
  const firstEmail = "first-admin-" + firstOwnerId.toHexString() + "@example.test";
  const secondEmail = "first-admin-" + secondOwnerId.toHexString() + "@example.test";
  const raceEmail = "first-admin-" + raceOwnerId.toHexString() + "@example.test";
  const originalSettings = await AuthMethodSettings.collection.findOne({ key: "primary" });

  try {
    assert.equal(
      await AccessGrant.countDocuments({ role: "admin", status: "active", scopeId: null }),
      0,
      "test database must not contain an active platform admin",
    );
    await AuthMethodSettings.collection.deleteOne({ key: "primary" });
    await UserAccount.create([
      { _id: firstOwnerId, email: firstEmail, emailVerified: new Date(), status: "active" },
      { _id: secondOwnerId, email: secondEmail, emailVerified: new Date(), status: "active" },
      { _id: raceOwnerId, email: raceEmail, emailVerified: new Date(), status: "active" },
    ]);
    await AuthIdentity.create([
      { userId: firstOwnerId, provider: "google", providerAccountId: "google-" + firstOwnerId.toHexString() },
      { userId: secondOwnerId, provider: "apple", providerAccountId: "apple-" + secondOwnerId.toHexString() },
      { userId: raceOwnerId, provider: "google", providerAccountId: "google-" + raceOwnerId.toHexString() },
    ]);

    const repository = createFirstAdminBootstrapRepository();
    const first = await bootstrapFirstAdmin(
      { provider: "google" },
      { repository, configuredOwnerEmail: firstEmail, getReadiness: () => readyCatalogue },
    );
    assert.deepEqual(first, {
      ok: true,
      userId: firstOwnerId.toHexString(),
      provider: "google",
      settingsRevision: 2,
    });
    assert.equal(
      await AccessGrant.countDocuments({ userId: firstOwnerId, role: "admin", status: "active", scopeId: null }),
      1,
    );
    const settings = await AuthMethodSettings.findOne({ key: "primary" }).lean();
    assert.equal(settings?.revision, 2);
    assert.equal(settings?.methods.find((entry: { methodId: string; enabled: boolean }) => entry.methodId === "google")?.enabled, true);
    assert.equal(settings?.methods.filter((entry: { methodId: string; enabled: boolean }) => entry.enabled).length, 1);
    const audit = await AuditEvent.findOne({
      action: "auth.first_admin.bootstrapped",
      targetId: firstOwnerId.toHexString(),
    }).lean();
    assert.ok(audit);
    assert.equal(audit.actorUserId?.toString(), firstOwnerId.toHexString());

    assert.deepEqual(
      await bootstrapFirstAdmin(
        { provider: "google" },
        { repository, configuredOwnerEmail: firstEmail, getReadiness: () => readyCatalogue },
      ),
      { ok: false, code: "admin_exists" },
    );

    await AccessGrant.collection.deleteOne({ userId: firstOwnerId, role: "admin", status: "active" });
    assert.deepEqual(
      await bootstrapFirstAdmin(
        { provider: "google" },
        { repository, configuredOwnerEmail: firstEmail, getReadiness: () => readyCatalogue },
      ),
      { ok: false, code: "admin_exists" },
      "immutable bootstrap audit prevents re-use after grant revocation",
    );
    await AuthMethodSettings.collection.deleteOne({ key: "primary" });

    const failingRepository = {
      ...repository,
      appendAudit: async () => {
        throw new Error("Injected audit failure");
      },
    };
    const failed = await bootstrapFirstAdmin(
      { provider: "apple" },
      { repository: failingRepository, configuredOwnerEmail: secondEmail, getReadiness: () => readyCatalogue },
    );
    assert.deepEqual(failed, { ok: false, code: "unavailable" });
    assert.equal(
      await AccessGrant.countDocuments({ userId: secondOwnerId, role: "admin", status: "active" }),
      0,
    );
    assert.equal(await AuthMethodSettings.findOne({ key: "primary" }).lean(), null);
    assert.equal(
      await AuditEvent.countDocuments({ action: "auth.first_admin.bootstrapped", targetId: secondOwnerId.toHexString() }),
      0,
    );

    await AuthMethodSettings.collection.deleteOne({ key: "primary" });
    const concurrentResults = await Promise.all([
      bootstrapFirstAdmin(
        { provider: "google" },
        { repository, configuredOwnerEmail: raceEmail, getReadiness: () => readyCatalogue },
      ),
      bootstrapFirstAdmin(
        { provider: "google" },
        { repository, configuredOwnerEmail: raceEmail, getReadiness: () => readyCatalogue },
      ),
    ]);
    assert.equal(concurrentResults.filter((result) => result.ok).length, 1);
    assert.equal(
      concurrentResults.filter((result) => !result.ok).length,
      1,
    );
    assert.equal(
      await AccessGrant.countDocuments({ userId: raceOwnerId, role: "admin", status: "active", scopeId: null }),
      1,
    );
    assert.equal(
      await AuditEvent.countDocuments({ action: "auth.first_admin.bootstrapped", targetId: raceOwnerId.toHexString() }),
      1,
    );
  } finally {
    await AccessGrant.collection.deleteMany({ userId: { $in: [firstOwnerId, secondOwnerId, raceOwnerId] } });
    await AuthIdentity.collection.deleteMany({ userId: { $in: [firstOwnerId, secondOwnerId, raceOwnerId] } });
    await UserAccount.collection.deleteMany({ _id: { $in: [firstOwnerId, secondOwnerId, raceOwnerId] } });
    await AuditEvent.collection.deleteMany({
      action: "auth.first_admin.bootstrapped",
      targetId: { $in: [firstOwnerId.toHexString(), secondOwnerId.toHexString(), raceOwnerId.toHexString()] },
    });
    if (originalSettings) {
      await AuthMethodSettings.collection.replaceOne(
        { key: "primary" },
        originalSettings,
        { upsert: true },
      );
    } else {
      await AuthMethodSettings.collection.deleteOne({ key: "primary" });
    }
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
});

after(async () => {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});
