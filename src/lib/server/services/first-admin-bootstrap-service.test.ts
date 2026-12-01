import assert from "node:assert/strict";
import { test } from "node:test";
import type { ClientSession } from "mongoose";
import { AUTH_METHOD_IDS } from "../models/auth-method-settings";
import type { AuthMethodReadiness } from "../auth/auth-method-readiness";
import {
  bootstrapFirstAdmin,
  type FirstAdminBootstrapRepository,
} from "./first-admin-bootstrap-service";

const ownerId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const readiness: AuthMethodReadiness[] = AUTH_METHOD_IDS.map((methodId) => ({
  methodId,
  credentialsPresent: true,
  missingEnvironment: [],
  integrationAvailable: true,
  canEnable: true,
  blockers: [],
}));

type State = {
  adminExists: boolean;
  revision: number;
  enabledProvider: string | null;
  grants: string[];
  audits: string[];
};

function fakeRepository(options: {
  adminExists?: boolean;
  owner?: { id: string; status: string; emailVerified: Date | null } | null;
  identity?: boolean;
  conflict?: boolean;
  auditFails?: boolean;
} = {}) {
  const state: State = {
    adminExists: options.adminExists ?? false,
    revision: 1,
    enabledProvider: null,
    grants: [],
    audits: [],
  };
  const repository: FirstAdminBootstrapRepository = {
    connect: async () => undefined,
    runTransaction: async <T>(work: (session: ClientSession) => Promise<T>) => {
      const before = structuredClone(state);
      try {
        return await work({} as ClientSession);
      } catch (error) {
        Object.assign(state, before);
        throw error;
      }
    },
    hasActivePlatformAdmin: async () => state.adminExists,
    hasPriorBootstrapAudit: async () => state.audits.length > 0,
    findVerifiedOwner: async () => options.owner === undefined
      ? { id: ownerId, status: "active", emailVerified: new Date("2026-01-01T00:00:00.000Z") }
      : options.owner,
    hasProviderIdentity: async () => options.identity ?? true,
    ensureSettings: async () => ({
      revision: state.revision,
      methods: AUTH_METHOD_IDS.map((methodId, position) => ({
        methodId,
        enabled: false,
        position,
      })),
    }),
    enableOnlyMethod: async (_session, input) => {
      if (options.conflict || input.expectedRevision !== state.revision) return null;
      state.enabledProvider = input.provider;
      state.revision += 1;
      return state.revision;
    },
    createAdminGrant: async (_session, userId) => {
      state.grants.push(userId);
      state.adminExists = true;
    },
    appendAudit: async (_session, input) => {
      if (options.auditFails) throw new Error("audit unavailable");
      state.audits.push(input.actorUserId);
    },
  };
  return { repository, state };
}

function deps(repository: FirstAdminBootstrapRepository, overrides: Record<string, unknown> = {}) {
  return {
    repository,
    configuredOwnerEmail: "Owner@example.com",
    environment: {
      MANTICORE_BOOTSTRAP_ARMED: "true",
      MANTICORE_BOOTSTRAP_PROVIDER: "google",
      MANTICORE_BOOTSTRAP_PROVIDER_SUBJECT: "verified-google-subject",
      MANTICORE_BOOTSTRAP_EXPIRES_AT: new Date(Date.now() + 600_000).toISOString(),
    },
    getReadiness: () => readiness,
    ...overrides,
  };
}

test("bootstrap grants only the configured verified owner and enables one ready OAuth method", async () => {
  const fake = fakeRepository();
  const result = await bootstrapFirstAdmin({ provider: "google" }, deps(fake.repository));
  assert.deepEqual(result, {
    ok: true,
    userId: ownerId,
    provider: "google",
    settingsRevision: 2,
  });
  assert.deepEqual(fake.state.grants, [ownerId]);
  assert.deepEqual(fake.state.audits, [ownerId]);
  assert.equal(fake.state.enabledProvider, "google");
});

test("rejects invalid arguments and missing or malformed configured owner email", async () => {
  const fake = fakeRepository();
  assert.deepEqual(
    await bootstrapFirstAdmin({ provider: "facebook" }, deps(fake.repository)),
    { ok: false, code: "invalid" },
  );
  assert.deepEqual(
    await bootstrapFirstAdmin({ provider: "google", userId: ownerId }, deps(fake.repository)),
    { ok: false, code: "invalid" },
  );
  assert.deepEqual(
    await bootstrapFirstAdmin({ provider: "google" }, deps(fake.repository, { configuredOwnerEmail: "bad" })),
    { ok: false, code: "owner_not_ready" },
  );
  assert.equal(fake.state.grants.length, 0);
});

test("requires an active canonical account, verified email and matching provider identity", async () => {
  const missing = fakeRepository({ owner: null });
  assert.deepEqual(
    await bootstrapFirstAdmin({ provider: "google" }, deps(missing.repository)),
    { ok: false, code: "owner_not_ready" },
  );
  const inactive = fakeRepository({ owner: { id: ownerId, status: "suspended", emailVerified: new Date() } });
  assert.deepEqual(
    await bootstrapFirstAdmin({ provider: "google" }, deps(inactive.repository)),
    { ok: false, code: "owner_not_ready" },
  );
  const unverified = fakeRepository({ owner: { id: ownerId, status: "active", emailVerified: null } });
  assert.deepEqual(
    await bootstrapFirstAdmin({ provider: "google" }, deps(unverified.repository)),
    { ok: false, code: "owner_not_ready" },
  );
  const noIdentity = fakeRepository({ identity: false });
  assert.deepEqual(
    await bootstrapFirstAdmin({ provider: "google" }, deps(noIdentity.repository)),
    { ok: false, code: "owner_not_ready" },
  );
});

test("refuses an existing administrator and incomplete provider readiness", async () => {
  const existing = fakeRepository({ adminExists: true });
  assert.deepEqual(
    await bootstrapFirstAdmin({ provider: "google" }, deps(existing.repository)),
    { ok: false, code: "admin_exists" },
  );
  const unready = readiness.map((item) => item.methodId === "google"
    ? { ...item, canEnable: false }
    : item);
  const fake = fakeRepository();
  assert.deepEqual(
    await bootstrapFirstAdmin({ provider: "google" }, deps(fake.repository, { getReadiness: () => unready })),
    { ok: false, code: "owner_not_ready" },
  );
});

test("immutable bootstrap audit prevents CLI bootstrap reuse after grant revocation", async () => {
  const fake = fakeRepository();
  fake.state.audits.push("historical-bootstrap");
  assert.deepEqual(
    await bootstrapFirstAdmin({ provider: "google" }, deps(fake.repository)),
    { ok: false, code: "admin_exists" },
  );
  assert.equal(fake.state.grants.length, 0);
});

test("settings conflict and audit failure do not leave a partial bootstrap", async () => {
  const conflict = fakeRepository({ conflict: true });
  assert.deepEqual(
    await bootstrapFirstAdmin({ provider: "google" }, deps(conflict.repository)),
    { ok: false, code: "settings_conflict" },
  );
  assert.equal(conflict.state.grants.length, 0);

  const auditFailure = fakeRepository({ auditFails: true });
  assert.deepEqual(
    await bootstrapFirstAdmin({ provider: "google" }, deps(auditFailure.repository)),
    { ok: false, code: "unavailable" },
  );
  assert.equal(auditFailure.state.grants.length, 0);
  assert.equal(auditFailure.state.enabledProvider, null);
  assert.equal(auditFailure.state.audits.length, 0);
});

test("CLI refuses unarmed or expired deployments and checks the pinned subject", async () => {
  const fake = fakeRepository();
  assert.deepEqual(await bootstrapFirstAdmin({ provider: "google" }, deps(fake.repository, { environment: {} })), { ok: false, code: "owner_not_ready" });
  const valid = deps(fake.repository).environment;
  assert.deepEqual(await bootstrapFirstAdmin({ provider: "google" }, deps(fake.repository, { environment: { ...valid, MANTICORE_BOOTSTRAP_EXPIRES_AT: new Date(Date.now() - 1000).toISOString() } })), { ok: false, code: "owner_not_ready" });
  const repository = { ...fake.repository, hasProviderIdentity: async (_id: string, _provider: string, subject: string) => {
    assert.equal(subject, "wrong-subject");
    return false;
  }};
  assert.deepEqual(await bootstrapFirstAdmin({ provider: "google" }, deps(repository, { environment: { ...valid, MANTICORE_BOOTSTRAP_PROVIDER_SUBJECT: "wrong-subject" } })), { ok: false, code: "owner_not_ready" });
  assert.equal(fake.state.grants.length, 0);
});
