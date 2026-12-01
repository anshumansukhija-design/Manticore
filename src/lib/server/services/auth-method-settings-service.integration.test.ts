import { registerSessionAuthority, revokeSessionAuthority } from "../auth/session-authority";
import { SessionAuthority } from "../models/session-authority";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { after, test } from "node:test";
import mongoose, { Types } from "mongoose";
import { connectToDatabase } from "../db";
import { AUTH_METHOD_IDS, AuthMethodSettings } from "../models/auth-method-settings";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";
import { UserAccount } from "../models/user-account";
import { AdminStepUpProof } from "../models/admin-step-up-proof";
import { hashStepUpProof, hashStepUpSession } from "../auth/admin-step-up-proof";
import {
  createAuthMethodSettingsServiceRepository,
  digestAuthMethodSettingsCommand,
  updateAuthMethodSettings,
} from "./auth-method-settings-service";
import type { AuthMethodReadiness } from "../auth/auth-method-readiness";
import type { AuthMethodSettingsEntry } from "../auth/auth-method-settings-command";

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
    throw new Error(
      "Integration test is restricted to a loopback MongoDB host and the manticore_test database",
    );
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

const enabledGoogleMethods: AuthMethodSettingsEntry[] = AUTH_METHOD_IDS.map(
  (methodId, position) => ({
    methodId,
    enabled: methodId === "google",
    position,
  }),
);

test("auth method settings update and audit commit/abort together in MongoDB", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "MONGODB_URI must be set for the integration test");
  assertSafeTestDatabase(uri);
  await connectToDatabase();

  await Promise.all([
    AuthMethodSettings.init(),
    UserAccount.init(),
    AccessGrant.init(),
    AuditEvent.init(),
    AdminStepUpProof.init(),
  ]);

  const userId = new Types.ObjectId();
  const suffix = userId.toHexString();
  const email = "auth-settings-" + suffix + "@example.test";
  const failedRequestId = "auth-settings-fail-" + suffix;
  const successRequestId = "auth-settings-ok-" + suffix;
  const rollbackRequestId = "auth-settings-rollback-" + suffix;
  const originalSettings = await AuthMethodSettings.collection.findOne({ key: "primary" });

  try {
    await AuthMethodSettings.collection.deleteOne({ key: "primary" });
    await UserAccount.create({
      _id: userId,
      email,
      emailVerified: new Date(),
      status: "active",
    });
    const grant = await AccessGrant.create({
      userId,
      role: "admin",
      scopeId: null,
      grantedBy: userId,
    });

    const repository = createAuthMethodSettingsServiceRepository();
    const sessionId = randomBytes(32).toString("hex");
    await SessionAuthority.init();
    assert.equal(await repository.runTransaction(session => registerSessionAuthority(
      suffix, sessionId, new Date(Date.now() + 300_000), session,
    )), true);
    const stepUpProof = randomBytes(32).toString("hex");
    const input = {
      expectedRevision: 1,
      methods: enabledGoogleMethods,
      changeReason: "Integration test enable Google auth",
      requestId: successRequestId,
      stepUpProof,
    };
    const dependencies = {
      resolveSession: async () => ({ userId: suffix, sessionId }),
      getReadiness: () => readyCatalogue,
    };

    const now = new Date();
    await AdminStepUpProof.create({
      actorId: userId,
      proofHash: hashStepUpProof(stepUpProof),
      sessionHash: hashStepUpSession(sessionId),
      action: "auth.methods.update",
      commandDigest: digestAuthMethodSettingsCommand({
        expectedRevision: 1,
        update: { $set: { methods: enabledGoogleMethods, revision: 2, updatedBy: suffix, changeReason: input.changeReason } },
      }),
      verifiedAt: now,
      expiresAt: new Date(now.getTime() + 240_000),
    });
    const readProof = () => AdminStepUpProof.findOne({ proofHash: hashStepUpProof(stepUpProof) }).lean();
    const wrongCommand = await updateAuthMethodSettings({ ...input, changeReason: "Different settings reason" }, dependencies);
    assert.deepEqual(wrongCommand, { ok: false, code: "forbidden" });
    assert.equal(await AuthMethodSettings.findOne({ key: "primary" }).lean(), null);
    assert.equal((await readProof())?.consumedAt, null);

    const readTokens = async () => ({
      account: (await UserAccount.findById(userId).select("+authorizationWriteToken"))?.authorizationWriteToken,
      sessions: (await SessionAuthority.find({ userId }).sort({ _id: 1 }).select("+writeToken")).map(item => item.writeToken),
    });
    const beforeGrantDenied = await readTokens();
    await AccessGrant.updateOne({ _id: grant._id }, { $set: {
      status: "revoked", revokedBy: userId, revokedAt: new Date(),
    } });
    assert.deepEqual(await updateAuthMethodSettings(input, dependencies), { ok: false, code: "forbidden" });
    assert.deepEqual(await readTokens(), beforeGrantDenied);
    assert.equal((await readProof())?.consumedAt, null);
    assert.equal(await AuthMethodSettings.findOne({ key: "primary" }).lean(), null);
    assert.equal(await AuditEvent.findOne({ requestId: successRequestId }).lean(), null);
    await AccessGrant.create({ userId, role: "admin", scopeId: null, grantedBy: userId });

    let attempts = 0;
    const suspended = await updateAuthMethodSettings(input, {
      ...dependencies,
      repository: {
        ...repository,
        async runTransaction(work) {
          return repository.runTransaction(async session => {
            if (++attempts === 1) {
              await UserAccount.findById(userId).session(session).orFail();
              await UserAccount.updateOne({ _id: userId }, { $set: { status: "suspended" } });
            }
            return work(session);
          });
        },
      },
    });
    assert.deepEqual(suspended, { ok: false, code: "forbidden" });
    assert.ok(attempts >= 2);
    assert.equal(await AuthMethodSettings.findOne({ key: "primary" }).lean(), null);
    assert.equal(await AuditEvent.findOne({ requestId: successRequestId }).lean(), null);
    assert.equal((await readProof())?.consumedAt, null);
    await UserAccount.updateOne({ _id: userId }, { $set: { status: "active" } });

    const revokedBinding = randomBytes(32).toString("hex");
    const revokedProof = randomBytes(32).toString("hex");
    assert.equal(await repository.runTransaction(session => registerSessionAuthority(
      suffix, revokedBinding, new Date(Date.now() + 300_000), session,
    )), true);
    await AdminStepUpProof.create({
      actorId: userId,
      proofHash: hashStepUpProof(revokedProof),
      sessionHash: hashStepUpSession(revokedBinding),
      action: "auth.methods.update",
      commandDigest: digestAuthMethodSettingsCommand({
        expectedRevision: 1,
        update: { $set: { methods: enabledGoogleMethods, revision: 2, updatedBy: suffix, changeReason: input.changeReason } },
      }),
      verifiedAt: now,
      expiresAt: new Date(now.getTime() + 240_000),
    });
    const beforeSessionDenied = await readTokens();
    let revocationAttempts = 0;
    assert.deepEqual(await updateAuthMethodSettings({ ...input, stepUpProof: revokedProof }, {
      ...dependencies, resolveSession: async () => ({ userId: suffix, sessionId: revokedBinding }),
      repository: {
        ...repository,
        async runTransaction(work) {
          return repository.runTransaction(async session => {
            if (++revocationAttempts === 1) {
              await SessionAuthority.findOne({ userId }).session(session).orFail();
              assert.equal(await repository.runTransaction(revoker => revokeSessionAuthority(
                suffix, revokedBinding, { kind: "system", purpose: "credential_change" }, revoker,
              )), true);
            }
            return work(session);
          });
        },
      },
    }), { ok: false, code: "forbidden" });
    assert.ok(revocationAttempts >= 2);
    assert.deepEqual(await readTokens(), beforeSessionDenied);
    assert.equal(await AuditEvent.findOne({ requestId: successRequestId }).lean(), null);
    const deniedProof = await AdminStepUpProof.findOne({ proofHash: hashStepUpProof(revokedProof) }).lean();
    assert.equal(deniedProof?.consumedAt, null);
    assert.equal(await AuthMethodSettings.findOne({ key: "primary" }).lean(), null);

    const failingRepository = {
      ...repository,
      appendAudit: async () => {
        throw new Error("Injected audit insert failure");
      },
    };
    const failed = await updateAuthMethodSettings(
      { ...input, requestId: failedRequestId },
      { ...dependencies, repository: failingRepository },
    );

    assert.deepEqual(failed, { ok: false, code: "unavailable" });
    assert.equal(await AuthMethodSettings.findOne({ key: "primary" }).lean(), null);
    assert.equal(await AuditEvent.findOne({ requestId: failedRequestId }).lean(), null);
    assert.equal(await AuditEvent.countDocuments({ actorUserId: userId, "authSettingsTransition.after.revision": 2 }), 0);
    assert.equal((await readProof())?.consumedAt, null);

    const succeeded = await updateAuthMethodSettings(
      input,
      { ...dependencies, repository },
    );
    assert.deepEqual(succeeded, {
      ok: true,
      revision: 2,
      methods: enabledGoogleMethods,
    });

    assert.ok((await readProof())?.consumedAt instanceof Date);
    const persistedSettings = await AuthMethodSettings.findOne({ key: "primary" }).lean();
    assert.equal(persistedSettings?.revision, 2);
    const persistedMethods = persistedSettings?.methods as Array<{
      methodId: string;
      enabled: boolean;
    }> | undefined;
    assert.equal(
      persistedMethods?.find((entry) => entry.methodId === "google")?.enabled,
      true,
    );

    const audit = await AuditEvent.findOne({ requestId: successRequestId }).lean();
    assert.ok(audit);
    assert.equal(audit.actorUserId?.toString(), suffix);
    assert.equal(audit.action, "auth.methods.updated");
    assert.equal(audit.targetType, "auth_method_settings");
    assert.equal(audit.outcome, "success");
    assert.deepEqual(audit.changedFields, ["methods", "revision", "updatedBy", "changeReason"]);
    assert.deepEqual(audit.authSettingsTransition, {
      before: { revision: 1, methods: enabledGoogleMethods.map((entry) => ({ ...entry, enabled: false })) },
      after: { revision: 2, methods: enabledGoogleMethods },
    });

    const stale = await updateAuthMethodSettings(
      input,
      { ...dependencies, repository },
    );
    assert.deepEqual(stale, { ok: false, code: "conflict" });
    assert.equal(await AuditEvent.countDocuments({ requestId: successRequestId }), 1);
    const restoreMethods = enabledGoogleMethods.map((entry) => ({ ...entry, enabled: false }));
    const restoreProof = randomBytes(32).toString("hex");
    const restoreReason = "Restore recorded prior authentication settings";
    const restoreInput = { expectedRevision: 2, rollbackRevision: 1, methods: restoreMethods,
      changeReason: restoreReason, requestId: rollbackRequestId, stepUpProof: restoreProof };
    await AdminStepUpProof.create({
      actorId: userId, proofHash: hashStepUpProof(restoreProof), sessionHash: hashStepUpSession(sessionId),
      action: "auth.methods.update", commandDigest: digestAuthMethodSettingsCommand({
        expectedRevision: 2, rollbackRevision: 1,
        update: { $set: { methods: restoreMethods, revision: 3, updatedBy: suffix, changeReason: restoreReason } },
      }), verifiedAt: now, expiresAt: new Date(now.getTime() + 240_000),
    });
    assert.deepEqual(await updateAuthMethodSettings({ ...restoreInput, methods: enabledGoogleMethods }, dependencies),
      { ok: false, code: "invalid" });
    const restored = await updateAuthMethodSettings(restoreInput, dependencies);
    assert.deepEqual(restored, { ok: true, revision: 3, methods: restoreMethods });
    const rollbackAudit = await AuditEvent.findOne({ requestId: rollbackRequestId }).lean();
    assert.equal(rollbackAudit?.restoredFromRevision, 1);
    assert.deepEqual(rollbackAudit?.authSettingsTransition, {
      before: { revision: 2, methods: enabledGoogleMethods },
      after: { revision: 3, methods: restoreMethods },
    });
    assert.equal(await AuditEvent.countDocuments({ requestId: successRequestId }), 1);
  } finally {
    await SessionAuthority.collection.deleteMany({ userId });
    await AuditEvent.collection.deleteMany({ scopeId: suffix, targetType: "session_authority" });
    await AdminStepUpProof.deleteMany({ actorId: userId });
    await AccessGrant.collection.deleteMany({ userId });
    await UserAccount.collection.deleteOne({ _id: userId });
    await AuditEvent.collection.deleteMany({
      requestId: { $in: [failedRequestId, successRequestId, rollbackRequestId] },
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
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
});

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});
