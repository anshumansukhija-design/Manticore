import assert from "node:assert/strict";
import { after, test } from "node:test";
import mongoose, { Types } from "mongoose";
import { connectToDatabase } from "../db";
import { AUTH_METHOD_IDS, AuthMethodSettings } from "../models/auth-method-settings";
import { AccessGrant } from "../models/access-grant";
import { AuditEvent } from "../models/audit-event";
import { UserAccount } from "../models/user-account";
import {
  createAuthMethodSettingsServiceRepository,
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
  ]);

  const userId = new Types.ObjectId();
  const suffix = userId.toHexString();
  const email = "auth-settings-" + suffix + "@example.test";
  const failedRequestId = "auth-settings-fail-" + suffix;
  const successRequestId = "auth-settings-ok-" + suffix;
  const originalSettings = await AuthMethodSettings.collection.findOne({ key: "primary" });

  try {
    await AuthMethodSettings.collection.deleteOne({ key: "primary" });
    await UserAccount.create({
      _id: userId,
      email,
      emailVerified: new Date(),
      status: "active",
    });
    await AccessGrant.create({
      userId,
      role: "admin",
      scopeId: null,
      grantedBy: userId,
    });

    const baseRepository = createAuthMethodSettingsServiceRepository();
    let repositoryFailure: unknown = null;
    const repository = {
      ...baseRepository,
      connect: async (): Promise<void> => {
        try {
          await baseRepository.connect();
        } catch (error) {
          repositoryFailure = error;
          throw error;
        }
      },
      runTransaction: async <T>(work: (session: import("mongoose").ClientSession) => Promise<T>): Promise<T> => {
        try {
          return await baseRepository.runTransaction(work);
        } catch (error) {
          repositoryFailure = error;
          throw error;
        }
      },
    };
    const input = {
      expectedRevision: 1,
      methods: enabledGoogleMethods,
      changeReason: "Integration test enable Google auth",
      requestId: successRequestId,
    };
    const dependencies = {
      resolveSessionUserId: async () => suffix,
      getReadiness: () => readyCatalogue,
    };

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

    // The previous transaction intentionally failed during audit insertion.
    // Clear that expected error so this assertion reports the success-path failure.
    repositoryFailure = null;
    const succeeded = await updateAuthMethodSettings(
      input,
      { ...dependencies, repository },
    );
    assert.equal(
      succeeded.ok,
      true,
      repositoryFailure instanceof Error
        ? "Auth settings transaction failed: " + repositoryFailure.message
        : "Auth settings returned unavailable without a captured transaction error",
    );
    assert.deepEqual(succeeded, {
      ok: true,
      revision: 2,
      methods: enabledGoogleMethods,
    });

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

    const stale = await updateAuthMethodSettings(
      input,
      { ...dependencies, repository },
    );
    assert.deepEqual(stale, { ok: false, code: "conflict" });
    assert.equal(await AuditEvent.countDocuments({ requestId: successRequestId }), 1);
  } finally {
    await AccessGrant.collection.deleteMany({ userId });
    await UserAccount.collection.deleteOne({ _id: userId });
    await AuditEvent.collection.deleteMany({
      requestId: { $in: [failedRequestId, successRequestId] },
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
