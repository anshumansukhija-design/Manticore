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
  bootstrapFirstAdminOAuth,
  createFirstAdminOAuthTransactionRepository,
} from "./first-admin-oauth-transaction";
import type { AuthMethodReadiness } from "../auth/auth-method-readiness";

function assertSafeTestDatabase(uri: string): void {
  let parsed: URL;
  try { parsed = new URL(uri); } catch { throw new Error("Integration test requires a valid MongoDB URI"); }
  if (parsed.protocol !== "mongodb:" ||
      !["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) ||
      parsed.pathname !== "/manticore_test") {
    throw new Error("Integration test is restricted to loopback MongoDB and manticore_test");
  }
}

const ready: AuthMethodReadiness[] = AUTH_METHOD_IDS.map((methodId) => ({
  methodId, credentialsPresent: true, missingEnvironment: [],
  integrationAvailable: true, canEnable: true, blockers: [],
}));

function authorization(provider: "google" | "apple", subject: string) {
  return {
    MANTICORE_BOOTSTRAP_ARMED: "true",
    MANTICORE_BOOTSTRAP_PROVIDER: provider,
    MANTICORE_BOOTSTRAP_PROVIDER_SUBJECT: subject,
    MANTICORE_BOOTSTRAP_EXPIRES_AT: new Date(Date.now() + 600_000).toISOString(),
  };
}

test("first OAuth callback account, identity, admin grant, settings and audit are atomic and one-time", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "MONGODB_URI must be set for integration tests");
  assertSafeTestDatabase(uri);
  await connectToDatabase();
  await Promise.all([
    AuthMethodSettings.init(), AccessGrant.init(), AuditEvent.init(),
    AuthIdentity.init(), UserAccount.init(),
  ]);

  assert.equal(await AccessGrant.countDocuments({ role: "admin", status: "active", scopeId: null }), 0,
    "integration database must not contain an active platform admin");
  const ownerId = new Types.ObjectId();
  const email = "oauth-bootstrap-" + ownerId.toHexString() + "@example.test";
  const subject = "oauth-bootstrap-subject-" + ownerId.toHexString();
  const originalSettings = await AuthMethodSettings.collection.findOne({ key: "primary" });
  const repository = createFirstAdminOAuthTransactionRepository();

  try {
    await AuthMethodSettings.collection.deleteOne({ key: "primary" });
    const failingRepository = {
      ...repository,
      appendAudit: async () => { throw new Error("injected audit failure"); },
    };
    const failed = await bootstrapFirstAdminOAuth(
      { provider: "google", providerAccountId: subject, providerEmail: email, providerEmailVerified: true },
      { repository: failingRepository, configuredOwnerEmail: email, environment: authorization("google", subject), getReadiness: () => ready },
    );
    assert.deepEqual(failed, { ok: false, code: "unavailable" });
    assert.equal(await UserAccount.countDocuments({ email }), 0);
    assert.equal(await AuthIdentity.countDocuments({ provider: "google", providerAccountId: subject }), 0);
    assert.equal(await AccessGrant.countDocuments({ role: "admin", status: "active", scopeId: null }), 0);
    assert.equal(await AuthMethodSettings.findOne({ key: "primary" }).lean(), null);
    assert.equal(await AuditEvent.countDocuments({ action: "auth.methods.bootstrapped", "authSettingsTransition.after.revision": 2 }), 0);
    assert.equal(await AuditEvent.countDocuments({ action: "auth.first_admin.bootstrapped", targetId: ownerId.toHexString() }), 0);

    // The selected Google method may already be enabled from the user's
    // earlier setup; bootstrap must still create the missing first admin.
    await AuthMethodSettings.collection.insertOne({
      key: "primary",
      revision: 1,
      methods: AUTH_METHOD_IDS.map((methodId, position) => ({
        methodId, enabled: methodId === "google", position,
      })),
      updatedBy: null,
      changeReason: null,
    });
    const input = { provider: "google", providerAccountId: subject, providerEmail: email, providerEmailVerified: true };
    const results = await Promise.all([
      bootstrapFirstAdminOAuth(input, { repository, configuredOwnerEmail: email, environment: authorization("google", subject), getReadiness: () => ready }),
      bootstrapFirstAdminOAuth(input, { repository, configuredOwnerEmail: email, environment: authorization("google", subject), getReadiness: () => ready }),
    ]);
    assert.equal(results.filter((result) => result.ok).length, 1);
    assert.equal(await UserAccount.countDocuments({ email, status: "active", emailVerified: { $type: "date" } }), 1);
    const account = await UserAccount.findOne({ email }).lean();
    assert.ok(account);
    assert.equal(await AuthIdentity.countDocuments({ provider: "google", providerAccountId: subject, userId: account._id }), 1);
    assert.equal(await AccessGrant.countDocuments({ userId: account._id, role: "admin", status: "active", scopeId: null }), 1);
    const grant = await AccessGrant.findOne({ userId: account._id, role: "admin" }).lean();
    assert.equal(grant?.grantOrigin, "first-admin-bootstrap");
    assert.equal(grant?.grantedBy, null);
    const audit = await AuditEvent.findOne({ action: "auth.first_admin.bootstrapped", targetId: account._id.toString() }).lean();
    assert.equal(audit?.actorType, "system");
    assert.equal(audit?.actorUserId, null);
    assert.equal(audit?.scopeType, "provider");
    assert.equal(audit?.scopeId, "google");
    const settings = await AuthMethodSettings.findOne({ key: "primary" }).lean();
    assert.equal(settings?.revision, 2);
    const version = await AuditEvent.findOne({ action: "auth.methods.bootstrapped", scopeType: "bootstrap_owner", scopeId: account._id.toString() }).lean();
    assert.ok(version);
    assert.equal(version.actorType, "system");
    assert.equal(version.actorUserId, null);
    assert.deepEqual(version.authSettingsTransition, {
      before: { revision: 1, methods: AUTH_METHOD_IDS.map((methodId, position) => ({ methodId, position, enabled: methodId === "google" })) },
      after: { revision: 2, methods: AUTH_METHOD_IDS.map((methodId, position) => ({ methodId, position, enabled: methodId === "google" })) },
    });
    assert.equal(await AuditEvent.countDocuments({ action: "auth.methods.bootstrapped", scopeType: "bootstrap_owner", scopeId: account._id.toString() }), 1);
    assert.equal(settings?.updatedBy, null);
    assert.equal(settings?.methods.filter((entry: { enabled: boolean }) => entry.enabled).length, 1);
    assert.equal(settings?.methods.find((entry: { methodId: string }) => entry.methodId === "google")?.enabled, true);
    assert.equal(await AuditEvent.countDocuments({
      action: "auth.first_admin.bootstrapped", targetId: account._id.toString(), outcome: "success",
    }), 1);

    const replay = await bootstrapFirstAdminOAuth(input, {
      repository, configuredOwnerEmail: email, environment: authorization("google", subject), getReadiness: () => ready,
    });
    assert.deepEqual(replay, { ok: false, code: "admin_exists" });
  } finally {
    const createdAccount = await UserAccount.findOne({ email }).select({ _id: 1 }).lean();
    const createdAccountId = createdAccount?._id.toString();
    if (createdAccount) await AccessGrant.collection.deleteMany({ userId: createdAccount._id });
    await AuthIdentity.collection.deleteMany({ providerAccountId: subject });
    await UserAccount.collection.deleteMany({ email });
    await AuditEvent.collection.deleteMany({ action: "auth.methods.bootstrapped", scopeType: "bootstrap_owner", scopeId: createdAccountId ?? ownerId.toHexString() });
    await AuditEvent.collection.deleteMany({
      action: "auth.first_admin.bootstrapped",
      targetId: createdAccountId ?? ownerId.toHexString(),
    });
    if (originalSettings) {
      await AuthMethodSettings.collection.replaceOne({ key: "primary" }, originalSettings, { upsert: true });
    } else {
      await AuthMethodSettings.collection.deleteOne({ key: "primary" });
    }
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
});

after(async () => {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});
