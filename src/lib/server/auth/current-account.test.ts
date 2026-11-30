import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getCurrentPlatformAccount,
  hasCurrentPlatformRole,
  loadCurrentAccount,
  type CurrentAccountRepository,
} from "./current-account";

const userId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const otherUserId = "bbbbbbbbbbbbbbbbbbbbbbbb";

function repository(
  overrides: Partial<CurrentAccountRepository> = {},
): CurrentAccountRepository {
  return {
    connect: async () => undefined,
    findAccountById: async (id) => ({
      id,
      email: "owner@example.test",
      status: "active",
    }),
    listActiveGrants: async () => [],
    ...overrides,
  };
}

test("loads canonical active account and filters untrusted/inactive grants", async () => {
  const account = await loadCurrentAccount(userId, repository({
    listActiveGrants: async () => [
      { userId, role: "admin", status: "active", scopeId: null },
      { userId, role: "seller", status: "active", scopeId: "cccccccccccccccccccccccc" },
      { userId: otherUserId, role: "admin", status: "active", scopeId: null },
      { userId, role: "support", status: "revoked", scopeId: null },
      { userId, role: "admin", status: "active", scopeId: "cccccccccccccccccccccccc" },
      { userId, role: "unknown", status: "active", scopeId: null },
    ],
  }));

  assert.ok(account);
  assert.equal(account.id, userId);
  assert.equal(account.status, "active");
  assert.equal(account.grants.length, 2);
  assert.equal(hasCurrentPlatformRole(account, "admin"), true);
  assert.equal(hasCurrentPlatformRole(account, "support"), false);
});

test("rejects malformed session identifier before connecting", async () => {
  let connected = false;
  const repo = repository({ connect: async () => { connected = true; } });

  assert.equal(await loadCurrentAccount("not-an-object-id", repo), null);
  assert.equal(await loadCurrentAccount(null, repo), null);
  assert.equal(connected, false);
});

test("rejects missing, mismatched and inactive canonical accounts", async () => {
  assert.equal(await loadCurrentAccount(userId, repository({
    findAccountById: async () => null,
  })), null);
  assert.equal(await loadCurrentAccount(userId, repository({
    findAccountById: async () => ({
      id: otherUserId,
      email: "owner@example.test",
      status: "active",
    }),
  })), null);
  assert.equal(await loadCurrentAccount(userId, repository({
    findAccountById: async (id) => ({
      id,
      email: "owner@example.test",
      status: "suspended",
    }),
  })), null);
});

test("fails closed when database or grant lookup fails", async () => {
  assert.equal(await loadCurrentAccount(userId, repository({
    connect: async () => { throw new Error("db error"); },
  })), null);
  assert.equal(await loadCurrentAccount(userId, repository({
    listActiveGrants: async () => { throw new Error("grant lookup error"); },
  })), null);
});

test("platform role helper denies absent account and mismatched roles", async () => {
  const account = await loadCurrentAccount(userId, repository({
    listActiveGrants: async () => [
      { userId, role: "support", status: "active", scopeId: null },
    ],
  }));

  assert.equal(hasCurrentPlatformRole(null, "admin"), false);
  assert.equal(hasCurrentPlatformRole(account, "admin"), false);
  assert.equal(hasCurrentPlatformRole(account, "support"), true);
});

test("platform account lookup fails closed without an authenticated session", async () => {
  assert.equal(await getCurrentPlatformAccount("admin"), null);
});
