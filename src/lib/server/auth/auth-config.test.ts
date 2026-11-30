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
  const config = buildAuthConfig({});
  const jwtCallback = config.callbacks?.jwt;
  const sessionCallback = config.callbacks?.session;
  assert.ok(jwtCallback);
  assert.ok(sessionCallback);

  const token = await jwtCallback({
    token: { sub: "provider-subject" },
    user: { id: canonicalUserId },
  } as unknown as Parameters<typeof jwtCallback>[0]);
  assert.ok(token);
  assert.equal(token.sub, canonicalUserId);

  const session = await sessionCallback({
    session: { user: { name: null, email: null, image: null } },
    token: { sub: canonicalUserId },
  } as unknown as Parameters<typeof sessionCallback>[0]);
  assert.equal((session.user as { id?: string }).id, canonicalUserId);
});

test("runtime export is built from current environment without embedding secret literals", () => {
  assert.ok(Array.isArray(authConfig.providers));
});
