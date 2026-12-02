import assert from "node:assert/strict";
import { test } from "node:test";
import type { ClientSession } from "mongoose";
import { AUTH_METHOD_IDS } from "../models/auth-method-settings";
import type { AuthMethodReadiness } from "../auth/auth-method-readiness";
import {
  bootstrapFirstAdminOAuth,
  type FirstAdminOAuthTransactionRepository,
} from "./first-admin-oauth-transaction";

const ownerId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const subject = "verified-google-subject";
const ready: AuthMethodReadiness[] = AUTH_METHOD_IDS.map((methodId) => ({
  methodId, credentialsPresent: true, missingEnvironment: [],
  integrationAvailable: true, canEnable: true, blockers: [],
}));

type Account = { id: string; email: string; status: string; emailVerified: Date | null };
type State = {
  admin: boolean;
  accounts: Map<string, Account>;
  identities: Map<string, string>;
  settingsRevision: number;
  enabledProvider: string | null;
  grants: string[];
  audits: string[];
};

function fakeRepository(options: {
  admin?: boolean;
  existingAccount?: Account | null;
  existingIdentity?: string | null;
  failAudit?: boolean;
  failTransaction?: boolean;
  settingsConflict?: boolean;
  alreadyEnabledProvider?: string | null;
  priorBootstrapAudit?: boolean;
} = {}) {
  const state: State = {
    admin: options.admin ?? false,
    accounts: new Map(),
    identities: new Map(),
    settingsRevision: 1,
    enabledProvider: options.alreadyEnabledProvider ?? null,
    grants: [],
    audits: [],
  };
  if (options.existingAccount) state.accounts.set(options.existingAccount.id, options.existingAccount);
  if (options.existingIdentity) state.identities.set("google:" + subject, options.existingIdentity);
  if (options.priorBootstrapAudit) state.audits.push("historical-bootstrap");

  let tail: Promise<void> = Promise.resolve();
  const repository: FirstAdminOAuthTransactionRepository = {
    connect: async () => undefined,
    runTransaction: async <T>(work: (session: ClientSession) => Promise<T>) => {
      const previous = tail;
      let release!: () => void;
      tail = new Promise<void>((resolve) => { release = resolve; });
      await previous;
      const before = structuredClone(state);
      try {
        const result = await work({} as ClientSession);
        if (options.failTransaction) throw new Error("transaction commit failed");
        return result;
      } catch (error) {
        state.admin = before.admin;
        state.accounts = before.accounts;
        state.identities = before.identities;
        state.settingsRevision = before.settingsRevision;
        state.enabledProvider = before.enabledProvider;
        state.grants = before.grants;
        state.audits = before.audits;
        throw error;
      } finally {
        release();
      }
    },
    hasActivePlatformAdmin: async () => state.admin,
    hasPriorBootstrapAudit: async () => state.audits.length > 0,
    findIdentity: async (provider, providerSubject) => {
      const userId = state.identities.get(provider + ":" + providerSubject);
      return userId ? { userId } : null;
    },
    findAccount: async (id) => state.accounts.get(id) ?? null,
    findAccountByEmail: async (email) => [...state.accounts.values()].find((account) => account.email === email) ?? null,
    createAccount: async (email, verifiedAt) => {
      state.accounts.set(ownerId, { id: ownerId, email, status: "active", emailVerified: verifiedAt });
      return { id: ownerId };
    },
    createIdentity: async (provider, providerSubject, userId) => {
      state.identities.set(provider + ":" + providerSubject, userId);
    },
    enableProviderWithSerializationGuard: async (provider) => {
      if (options.settingsConflict || (state.enabledProvider && state.enabledProvider !== provider) || state.settingsRevision !== 1) return null;
      state.enabledProvider = provider;
      return ++state.settingsRevision;
    },
    createAdminGrant: async (userId) => {
      state.grants.push(userId);
      state.admin = true;
    },
    appendAudit: async (userId) => {
      if (options.failAudit) throw new Error("audit insert failed");
      state.audits.push(userId);
    },
  };
  return { repository, state };
}

function input(overrides: Record<string, unknown> = {}) {
  return {
    provider: "google",
    providerAccountId: subject,
    providerEmail: "Owner@example.com",
    providerEmailVerified: true,
    ...overrides,
  };
}
function deps(repository: FirstAdminOAuthTransactionRepository, overrides: Record<string, unknown> = {}) {
  return {
    repository,
    configuredOwnerEmail: "owner@example.com",
    environment: {
      MANTICORE_BOOTSTRAP_ARMED: "true",
      MANTICORE_BOOTSTRAP_PROVIDER: "google",
      MANTICORE_BOOTSTRAP_PROVIDER_SUBJECT: subject,
      MANTICORE_BOOTSTRAP_EXPIRES_AT: new Date(Date.now() + 600_000).toISOString(),
    },
    getReadiness: () => ready,
    ...overrides,
  };
}

test("verified configured owner account, identity, admin grant and audit bootstrap atomically", async () => {
  const fake = fakeRepository();
  const result = await bootstrapFirstAdminOAuth(input(), deps(fake.repository));
  assert.deepEqual(result, {
    ok: true, userId: ownerId, provider: "google", settingsRevision: 2,
  });
  assert.equal(fake.state.accounts.size, 1);
  assert.equal(fake.state.identities.get("google:" + subject), ownerId);
  assert.deepEqual(fake.state.grants, [ownerId]);
  assert.deepEqual(fake.state.audits, [ownerId]);
  assert.equal(fake.state.enabledProvider, "google");
});

test("selected OAuth method may already be enabled before first-admin bootstrap", async () => {
  const fake = fakeRepository({ alreadyEnabledProvider: "google" });
  const result = await bootstrapFirstAdminOAuth(input(), deps(fake.repository));
  assert.equal(result.ok, true);
  assert.equal(fake.state.enabledProvider, "google");
  assert.deepEqual(fake.state.grants, [ownerId]);
  assert.deepEqual(fake.state.audits, [ownerId]);
});

test("upgrades a previously created canonical owner identity exactly once", async () => {
  const account: Account = {
    id: ownerId, email: "owner@example.com", status: "active",
    emailVerified: new Date("2026-01-01T00:00:00.000Z"),
  };
  const fake = fakeRepository({ existingAccount: account, existingIdentity: ownerId });
  const result = await bootstrapFirstAdminOAuth(input(), deps(fake.repository));
  assert.equal(result.ok, true);
  assert.equal(fake.state.accounts.size, 1);
  assert.equal(fake.state.identities.size, 1);
  assert.deepEqual(fake.state.grants, [ownerId]);
});

test("rejects configured email mismatch and unverified provider email before persistence", async () => {
  const mismatch = fakeRepository();
  assert.deepEqual(
    await bootstrapFirstAdminOAuth(input({ providerEmail: "attacker@example.com" }), deps(mismatch.repository)),
    { ok: false, code: "email_mismatch" },
  );
  const unverified = fakeRepository();
  assert.deepEqual(
    await bootstrapFirstAdminOAuth(input({ providerEmailVerified: false }), deps(unverified.repository)),
    { ok: false, code: "unverified" },
  );
  assert.equal(mismatch.state.accounts.size, 0);
  assert.equal(unverified.state.accounts.size, 0);
});

test("rejects existing active admin and refuses replay", async () => {
  const existing = fakeRepository({ admin: true });
  assert.deepEqual(
    await bootstrapFirstAdminOAuth(input(), deps(existing.repository)),
    { ok: false, code: "admin_exists" },
  );
  const once = fakeRepository();
  assert.equal((await bootstrapFirstAdminOAuth(input(), deps(once.repository))).ok, true);
  assert.deepEqual(
    await bootstrapFirstAdminOAuth(input(), deps(once.repository)),
    { ok: false, code: "admin_exists" },
  );
  assert.equal(once.state.grants.length, 1);
});

test("immutable prior bootstrap audit prevents reuse after the grant is revoked", async () => {
  const fake = fakeRepository({ priorBootstrapAudit: true });
  assert.deepEqual(
    await bootstrapFirstAdminOAuth(input(), deps(fake.repository)),
    { ok: false, code: "admin_exists" },
  );
  assert.equal(fake.state.grants.length, 0);
});

test("existing identity must belong to the active verified configured owner", async () => {
  const wrong = fakeRepository({
    existingAccount: {
      id: "bbbbbbbbbbbbbbbbbbbbbbbb", email: "someone@example.com",
      status: "active", emailVerified: new Date(),
    },
    existingIdentity: "bbbbbbbbbbbbbbbbbbbbbbbb",
  });
  assert.deepEqual(
    await bootstrapFirstAdminOAuth(input(), deps(wrong.repository)),
    { ok: false, code: "not_ready" },
  );
  const unverifiedAccount = fakeRepository({
    existingAccount: {
      id: ownerId, email: "owner@example.com", status: "active", emailVerified: null,
    },
    existingIdentity: ownerId,
  });
  assert.deepEqual(
    await bootstrapFirstAdminOAuth(input(), deps(unverifiedAccount.repository)),
    { ok: false, code: "unverified" },
  );
});

test("dangling provider identity is denied without creating a replacement account", async () => {
  const fake = fakeRepository({ existingIdentity: "bbbbbbbbbbbbbbbbbbbbbbbb" });
  assert.deepEqual(
    await bootstrapFirstAdminOAuth(input(), deps(fake.repository)),
    { ok: false, code: "not_ready" },
  );
  assert.equal(fake.state.accounts.size, 0);
  assert.equal(fake.state.identities.size, 1);
  assert.equal(fake.state.grants.length, 0);
});

test("readiness and provider settings fail closed", async () => {
  const fake = fakeRepository();
  const blocked = ready.map((item) => item.methodId === "google" ? { ...item, canEnable: false } : item);
  assert.deepEqual(
    await bootstrapFirstAdminOAuth(input(), deps(fake.repository, { getReadiness: () => blocked })),
    { ok: false, code: "not_ready" },
  );
  assert.equal(fake.state.grants.length, 0);
});

test("settings conflict aborts all account and identity writes", async () => {
  const fake = fakeRepository({ settingsConflict: true });
  assert.deepEqual(
    await bootstrapFirstAdminOAuth(input(), deps(fake.repository)),
    { ok: false, code: "not_ready" },
  );
  assert.equal(fake.state.accounts.size, 0);
  assert.equal(fake.state.identities.size, 0);
  assert.equal(fake.state.grants.length, 0);
  assert.equal(fake.state.audits.length, 0);
  assert.equal(fake.state.enabledProvider, null);
});

test("audit and transaction failures roll back account, identity, grant and settings", async () => {
  for (const options of [{ failAudit: true }, { failTransaction: true }]) {
    const fake = fakeRepository(options);
    assert.deepEqual(
      await bootstrapFirstAdminOAuth(input(), deps(fake.repository)),
      { ok: false, code: "unavailable" },
    );
    assert.equal(fake.state.accounts.size, 0);
    assert.equal(fake.state.identities.size, 0);
    assert.equal(fake.state.grants.length, 0);
    assert.equal(fake.state.audits.length, 0);
    assert.equal(fake.state.enabledProvider, null);
    assert.equal(fake.state.admin, false);
  }
});

test("concurrent callback attempts create exactly one first admin and audit", async () => {
  const fake = fakeRepository();
  const results = await Promise.all([
    bootstrapFirstAdminOAuth(input(), deps(fake.repository)),
    bootstrapFirstAdminOAuth(input(), deps(fake.repository)),
  ]);
  assert.equal(results.filter((result) => result.ok).length, 1);
  assert.equal(results.filter((result) => !result.ok).length, 1);
  assert.equal(fake.state.grants.length, 1);
  assert.equal(fake.state.audits.length, 1);
});

test("bootstrap requires explicit unexpired deployment authorization of the exact provider subject", async () => {
  const fake = fakeRepository();
  const valid = deps(fake.repository).environment;
  for (const environment of [
    {},
    { ...valid, MANTICORE_BOOTSTRAP_ARMED: "false" },
    { ...valid, MANTICORE_BOOTSTRAP_PROVIDER: "apple" },
    { ...valid, MANTICORE_BOOTSTRAP_PROVIDER_SUBJECT: subject.toUpperCase() },
    { ...valid, MANTICORE_BOOTSTRAP_EXPIRES_AT: new Date(Date.now() - 1000).toISOString() },
    { ...valid, MANTICORE_BOOTSTRAP_EXPIRES_AT: new Date(Date.now() + 3600000).toISOString() },
    { ...valid, MANTICORE_BOOTSTRAP_EXPIRES_AT: "invalid" },
  ]) {
    assert.deepEqual(await bootstrapFirstAdminOAuth(input(), deps(fake.repository, { environment })), { ok: false, code: "not_ready" });
  }
  assert.equal(fake.state.accounts.size, 0);
  assert.equal(fake.state.grants.length, 0);
  assert.equal(fake.state.audits.length, 0);
});
