import assert from "node:assert/strict";
import { test } from "node:test";
import {
  resolveOAuthAccount,
  type OAuthAccountRepository,
} from "./oauth-account";
import type { OAuthProviderId } from "../auth/oauth-identity-policy";

const providerSubject = "GoogleSub-0001";
const activeUserId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const newUserId = "bbbbbbbbbbbbbbbbbbbbbbbb";
const otherUserId = "cccccccccccccccccccccccc";

class FakeRepository implements OAuthAccountRepository {
  enabled = true;
  activePlatformAdmin = false;
  identities = new Map<string, string>();
  accounts = new Map<string, string>();
  existingEmails = new Set<string>();
  createUserError: Error | null = null;
  createIdentityError: Error | null = null;
  createIdentityWritesThenErrors = false;
  raceIdentity: { provider: OAuthProviderId; subject: string; userId: string } | null = null;
  createdUsers: Array<{ id: string; email: string; verifiedAt: Date }> = [];
  createdIdentities: Array<{ provider: OAuthProviderId; subject: string; userId: string }> = [];
  cleanedUsers: Array<{ userId: string; email: string }> = [];
  identityLookups = 0;

  async connect() {}

  async isMethodEnabled() {
    return this.enabled;
  }

  async hasActivePlatformAdmin() {
    return this.activePlatformAdmin;
  }

  async findIdentity(provider: OAuthProviderId, subject: string) {
    this.identityLookups += 1;
    const key = provider + ":" + subject;
    const userId = this.identities.get(key);
    if (userId) return { userId };
    if (
      this.identityLookups > 1 &&
      this.raceIdentity?.provider === provider &&
      this.raceIdentity.subject === subject
    ) {
      return { userId: this.raceIdentity.userId };
    }
    return null;
  }

  async findAccountById(userId: string) {
    const status = this.accounts.get(userId);
    return status ? { id: userId, status } : null;
  }

  async emailExists(email: string) {
    return this.existingEmails.has(email);
  }

  async createUser(email: string, verifiedAt: Date) {
    if (this.createUserError) throw this.createUserError;
    this.createdUsers.push({ id: newUserId, email, verifiedAt });
    this.accounts.set(newUserId, "active");
    this.existingEmails.add(email);
    return { id: newUserId };
  }

  async createIdentity(provider: OAuthProviderId, subject: string, userId: string) {
    if (this.createIdentityError && !this.createIdentityWritesThenErrors) {
      throw this.createIdentityError;
    }
    this.createdIdentities.push({ provider, subject, userId });
    this.identities.set(provider + ":" + subject, userId);
    if (this.createIdentityError) throw this.createIdentityError;
  }

  async cleanupUserIfUnlinked(userId: string, email: string) {
    if ([...this.identities.values()].includes(userId)) return;
    this.cleanedUsers.push({ userId, email });
    this.accounts.delete(userId);
    this.existingEmails.delete(email);
  }
}

function baseInput(
  overrides: Partial<Parameters<typeof resolveOAuthAccount>[0]> = {},
) {
  return {
    provider: "google",
    providerAccountId: providerSubject,
    providerEmail: "Customer@example.com",
    providerEmailVerified: true,
    ...overrides,
  };
}

test("disabled methods fail closed without creating an account", async () => {
  const repository = new FakeRepository();
  repository.enabled = false;

  assert.equal(await resolveOAuthAccount(baseInput(), repository), null);
  assert.equal(repository.createdUsers.length, 0);
});

test("first-admin callback delegates to the atomic bootstrap and returns its canonical owner ID", async () => {
  const repository = new FakeRepository();
  repository.enabled = false;
  let received: unknown;
  const bootstrapper = async (input: unknown) => {
    received = input;
    repository.activePlatformAdmin = true;
    return { ok: true as const, userId: newUserId, provider: "google" as const, settingsRevision: 2 };
  };

  assert.equal(
    await resolveOAuthAccount(baseInput(), repository, "CUSTOMER@example.com", bootstrapper),
    newUserId,
  );
  assert.deepEqual(received, {
    provider: "google",
    providerAccountId: providerSubject,
    providerEmail: "Customer@example.com",
    providerEmailVerified: true,
  });
  assert.equal(repository.createdUsers.length, 0);
  assert.equal(repository.createdIdentities.length, 0);
  assert.equal(repository.activePlatformAdmin, true);
});

test("previously created canonical owner identity is upgraded through atomic bootstrap", async () => {
  const repository = new FakeRepository();
  repository.enabled = false;
  repository.identities.set("google:" + providerSubject, activeUserId);
  repository.accounts.set(activeUserId, "active");
  let called = false;
  const bootstrapper = async () => {
    called = true;
    return { ok: true as const, userId: activeUserId, provider: "google" as const, settingsRevision: 2 };
  };

  assert.equal(await resolveOAuthAccount(baseInput(), repository, "customer@example.com", bootstrapper), activeUserId);
  assert.equal(called, true);
  assert.equal(repository.createdUsers.length, 0);
});

test("first-admin bootstrap rejects mismatched/unverified email and an existing active admin", async () => {
  const mismatched = new FakeRepository();
  mismatched.enabled = false;
  assert.equal(
    await resolveOAuthAccount(baseInput(), mismatched, "other@example.com"),
    null,
  );
  assert.equal(mismatched.createdUsers.length, 0);

  const unverified = new FakeRepository();
  unverified.enabled = false;
  assert.equal(
    await resolveOAuthAccount(baseInput({ providerEmailVerified: false }), unverified, "customer@example.com"),
    null,
  );
  assert.equal(unverified.createdUsers.length, 0);

  const adminExists = new FakeRepository();
  adminExists.enabled = false;
  adminExists.activePlatformAdmin = true;
  assert.equal(
    await resolveOAuthAccount(baseInput(), adminExists, "customer@example.com"),
    null,
  );
  assert.equal(adminExists.createdUsers.length, 0);
});

test("existing active identity resolves to canonical account", async () => {
  const repository = new FakeRepository();
  repository.identities.set("google:" + providerSubject, activeUserId);
  repository.accounts.set(activeUserId, "active");

  assert.equal(await resolveOAuthAccount(baseInput({
    providerEmail: null,
    providerEmailVerified: false,
  }), repository), activeUserId);
  assert.equal(repository.createdUsers.length, 0);
});

test("existing suspended identity is denied", async () => {
  const repository = new FakeRepository();
  repository.identities.set("google:" + providerSubject, activeUserId);
  repository.accounts.set(activeUserId, "suspended");

  assert.equal(await resolveOAuthAccount(baseInput(), repository), null);
  assert.equal(repository.createdUsers.length, 0);
});

test("new verified account and provider identity are created", async () => {
  const repository = new FakeRepository();

  assert.equal(await resolveOAuthAccount(baseInput(), repository), newUserId);
  assert.deepEqual(repository.createdUsers, [{
    id: newUserId,
    email: "customer@example.com",
    verifiedAt: repository.createdUsers[0]?.verifiedAt,
  }]);
  assert.ok(repository.createdUsers[0]?.verifiedAt instanceof Date);
  assert.deepEqual(repository.createdIdentities, [{
    provider: "google",
    subject: providerSubject,
    userId: newUserId,
  }]);
});

test("existing email is not auto-linked and unverified email cannot create", async () => {
  const existingEmail = new FakeRepository();
  existingEmail.existingEmails.add("customer@example.com");
  assert.equal(await resolveOAuthAccount(baseInput(), existingEmail), null);
  assert.equal(existingEmail.createdUsers.length, 0);

  const unverified = new FakeRepository();
  assert.equal(await resolveOAuthAccount(baseInput({
    providerEmailVerified: false,
  }), unverified), null);
  assert.equal(unverified.createdUsers.length, 0);
});

test("identity write failure cleans up only the newly created unlinked account", async () => {
  const repository = new FakeRepository();
  repository.createIdentityError = new Error("simulated write failure");

  assert.equal(await resolveOAuthAccount(baseInput(), repository), null);
  assert.deepEqual(repository.cleanedUsers, [{
    userId: newUserId,
    email: "customer@example.com",
  }]);
});

test("duplicate provider-subject race resolves winner and cleans own unlinked account", async () => {
  const repository = new FakeRepository();
  repository.createIdentityError = new Error("duplicate key");
  repository.raceIdentity = {
    provider: "google",
    subject: providerSubject,
    userId: otherUserId,
  };
  repository.accounts.set(otherUserId, "active");

  assert.equal(await resolveOAuthAccount(baseInput(), repository), otherUserId);
  assert.deepEqual(repository.cleanedUsers, [{
    userId: newUserId,
    email: "customer@example.com",
  }]);
});

test("invalid provider input is rejected before database connection", async () => {
  const repository = new FakeRepository();
  let connected = false;
  repository.connect = async () => {
    connected = true;
  };

  assert.equal(await resolveOAuthAccount(baseInput({ provider: "facebook" }), repository), null);
  assert.equal(connected, false);
});

test("does not clean up a user when identity insert succeeded before an error", async () => {
  const repository = new FakeRepository();
  repository.createIdentityError = new Error("simulated post-write response error");
  repository.createIdentityWritesThenErrors = true;

  assert.equal(await resolveOAuthAccount(baseInput(), repository), newUserId);
  assert.deepEqual(repository.cleanedUsers, []);
});
