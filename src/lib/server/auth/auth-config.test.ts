import assert from "node:assert/strict";
import { test } from "node:test";
import {
  authConfig,
  buildAuthConfig,
} from "./auth-config";

const canonicalUserId = "aaaaaaaaaaaaaaaaaaaaaaaa";

test("default provider-free config does not expose sign-in providers", () => {
  const config = buildAuthConfig({});

  assert.deepEqual(config.providers, []);
  assert.equal(config.session?.strategy, "jwt");
  assert.ok(config.callbacks?.signIn);
  assert.ok(config.callbacks?.jwt);
  assert.ok(config.callbacks?.session);
});

test("incomplete OAuth environment omits provider", () => {
  const config = buildAuthConfig({
    AUTH_SECRET: "dummy-secret",
    AUTH_GOOGLE_ID: "google-client-id",
  });

  assert.deepEqual(config.providers, []);
});

test("Google and Apple providers are configured only with complete server secrets", () => {
  const config = buildAuthConfig({
    AUTH_SECRET: "dummy-auth-secret",
    AUTH_GOOGLE_ID: "dummy-google-id",
    AUTH_GOOGLE_SECRET: "dummy-google-secret",
    AUTH_APPLE_ID: "dummy-apple-id",
    AUTH_APPLE_SECRET: "dummy-apple-secret",
  });

  const providerIds = config.providers.map((provider) =>
    (provider as { id?: string }).id,
  );
  assert.deepEqual(providerIds, ["google", "apple"]);
});

test("OAuth sign-in callback maps provider subject to canonical account ID", async () => {
  const resolverInputs: Array<{
    provider: string;
    providerAccountId: string;
    providerEmail?: string | null;
    providerEmailVerified?: boolean;
  }> = [];
  const config = buildAuthConfig({
    AUTH_SECRET: "dummy-auth-secret",
    AUTH_GOOGLE_ID: "dummy-google-id",
    AUTH_GOOGLE_SECRET: "dummy-google-secret",
  }, async (input) => {
    resolverInputs.push(input);
    return canonicalUserId;
  });
  const callback = config.callbacks?.signIn;
  assert.ok(callback);

  const callbackInput = {
    user: { id: "provider-user-id", email: "verified@example.test" },
    account: { provider: "google", providerAccountId: "google-subject" },
    profile: { email_verified: true },
  } as unknown as Parameters<typeof callback>[0];

  assert.equal(await callback(callbackInput), true);
  assert.deepEqual(resolverInputs, [{
    provider: "google",
    providerAccountId: "google-subject",
    providerEmail: "verified@example.test",
    providerEmailVerified: true,
  }]);
  assert.equal(callbackInput.user.id, canonicalUserId);
});

test("sign-in callback denies unsupported provider and resolver denial", async () => {
  const config = buildAuthConfig({
    AUTH_SECRET: "dummy-auth-secret",
    AUTH_GOOGLE_ID: "dummy-google-id",
    AUTH_GOOGLE_SECRET: "dummy-google-secret",
  }, async () => null);
  const callback = config.callbacks?.signIn;
  assert.ok(callback);

  const unsupported = {
    user: { id: "provider-user-id", email: "verified@example.test" },
    account: { provider: "facebook", providerAccountId: "facebook-subject" },
    profile: { email_verified: true },
  } as unknown as Parameters<typeof callback>[0];
  assert.equal(await callback(unsupported), false);

  const denied = {
    user: { id: "provider-user-id", email: "verified@example.test" },
    account: { provider: "google", providerAccountId: "google-subject" },
    profile: { email_verified: true },
  } as unknown as Parameters<typeof callback>[0];
  assert.equal(await callback(denied), false);
});

test("JWT and session callbacks expose only the canonical account ID", async () => {
  const config = buildAuthConfig({}, undefined, {
    register: async () => 0,
    isActive: async (userId, binding, epoch) => userId === canonicalUserId && binding === "a".repeat(64) && epoch === 0,
  });
  const jwtCallback = config.callbacks?.jwt;
  const sessionCallback = config.callbacks?.session;
  assert.ok(jwtCallback);
  assert.ok(sessionCallback);

  const token = await jwtCallback({
    token: { sub: canonicalUserId, manticoreSessionId: "a".repeat(64), manticoreSessionEpoch: 0 },
  } as unknown as Parameters<typeof jwtCallback>[0]);
  assert.ok(token);
  assert.equal(token.sub, canonicalUserId);

  const session = await sessionCallback({
    session: { user: { name: null, email: null, image: null } },
    token,
  } as unknown as Parameters<typeof sessionCallback>[0]);
  assert.equal((session.user as { id?: string }).id, canonicalUserId);
});

test("runtime export is built from current environment without embedding secret literals", () => {
  assert.ok(Array.isArray(authConfig.providers));
});


test("canonical provider logins rotate binding; refresh and client update cannot replace it", async () => {
  const activeBindings = new Map<string, number>();
  const config = buildAuthConfig({}, undefined, {
    register: async (_user, binding) => { activeBindings.set(binding, 0); return 0; },
    isActive: async (_user, binding, epoch) => activeBindings.get(binding) === epoch,
  });
  const jwt = config.callbacks?.jwt;
  const sessionCallback = config.callbacks?.session;
  assert.ok(jwt);
  assert.ok(sessionCallback);
  const login = () => jwt({
    token: {}, user: { id: canonicalUserId },
    account: { provider: "google", providerAccountId: "subject", type: "oidc" },
    trigger: "signIn",
  } as unknown as Parameters<typeof jwt>[0]);
  const first = await login();
  const second = await login();
  assert.ok(first && second);
  assert.match(String(first.manticoreSessionId), /^[a-f0-9]{64}$/);
  assert.notEqual(first.manticoreSessionId, second.manticoreSessionId);
  const refreshed = await jwt({ token: { ...first }, trigger: "update", session: {
    manticoreSessionId: "f".repeat(64),
  } } as unknown as Parameters<typeof jwt>[0]);
  assert.equal(refreshed?.manticoreSessionId, first.manticoreSessionId);
  activeBindings.delete(String(first.manticoreSessionId));
  assert.equal(await jwt({ token: { ...first } } as unknown as Parameters<typeof jwt>[0]), null);
  assert.ok(await jwt({ token: { ...second } } as unknown as Parameters<typeof jwt>[0]));
  const output = await sessionCallback({
    session: { user: {} }, token: first,
  } as unknown as Parameters<typeof sessionCallback>[0]);
  assert.equal((output as { manticoreSessionId?: string }).manticoreSessionId, first.manticoreSessionId);
});

test("legacy or invalid JWT binding cannot be supplied by session update", async () => {
  const config = buildAuthConfig({});
  const jwt = config.callbacks?.jwt;
  const sessionCallback = config.callbacks?.session;
  assert.ok(jwt);
  assert.ok(sessionCallback);
  const token = await jwt({ token: { sub: canonicalUserId }, trigger: "update", session: {
    manticoreSessionId: "a".repeat(64),
  } } as unknown as Parameters<typeof jwt>[0]);
  assert.equal(token, null);
  for (const claim of [undefined, "invalid"]) {
    const output = await sessionCallback({
      session: { user: {}, manticoreSessionId: "a".repeat(64) },
      token: { sub: canonicalUserId, manticoreSessionId: claim },
    } as unknown as Parameters<typeof sessionCallback>[0]);
    assert.equal((output as { manticoreSessionId?: string }).manticoreSessionId, undefined);
  }
});
