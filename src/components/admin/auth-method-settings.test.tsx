import assert from "node:assert/strict";
import test from "node:test";
import {
  AuthMethodRequestError,
  buildAuthMethodPatchPayload,
  getAuthMethodErrorMessage,
  getAuthMethodSettings,
  isValidChangeReason,
  patchAuthMethodSettings,
} from "./auth-method-settings";

const methodIds = ["google", "phone-otp", "email-otp", "apple"] as const;

function settingsFixture() {
  return {
    revision: 9,
    methods: methodIds.map((methodId, position) => ({
      methodId,
      enabled: methodId === "google",
      position,
      readiness: {
        methodId,
        credentialsPresent: methodId === "google",
        missingEnvironment: methodId === "google" ? [] : [`AUTH_${methodId.toUpperCase().replaceAll("-", "_")}_CONFIG`],
        integrationAvailable: methodId === "google" || methodId === "apple",
        canEnable: methodId === "google",
        blockers: methodId === "phone-otp" ? ["Phone OTP delivery adapter is unavailable."] : [],
      },
    })),
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function mockedFetch(
  responses: Response[],
  onRequest?: (input: RequestInfo | URL, init?: RequestInit) => void,
): typeof fetch {
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    onRequest?.(input, init);
    const response = responses.shift();
    assert.ok(response, "a mocked response should be queued");
    return response;
  }) as typeof fetch;
}

test("GET uses the implemented route and preserves server-enabled values and readiness", async () => {
  const fixture = settingsFixture();
  let capturedUrl: RequestInfo | URL = "";
  let capturedInit: RequestInit | undefined;
  const result = await getAuthMethodSettings(mockedFetch(
    [jsonResponse({ data: fixture })],
    (url, init) => { capturedUrl = url; capturedInit = init; },
  ));

  assert.equal(capturedUrl, "/api/admin/auth-methods");
  assert.equal(capturedInit?.method, "GET");
  assert.equal(capturedInit?.cache, "no-store");
  assert.equal(result.revision, 9);
  assert.deepEqual(result.methods.map((method) => method.methodId), methodIds);
  assert.equal(result.methods[0].enabled, true);
  assert.equal(result.methods[1].readiness.canEnable, false);
  assert.deepEqual(result.methods[1].readiness.blockers, ["Phone OTP delivery adapter is unavailable."]);
});

test("GET rejects malformed catalogue or inconsistent readiness data", async () => {
  await assert.rejects(
    getAuthMethodSettings(mockedFetch([jsonResponse({ data: { revision: 1, methods: [] } })])),
    /unexpected settings response/i,
  );

  const invalid = settingsFixture();
  invalid.methods[1].readiness.methodId = "google";
  await assert.rejects(
    getAuthMethodSettings(mockedFetch([jsonResponse({ data: invalid })])),
    /unexpected settings response/i,
  );

  const inconsistent = settingsFixture();
  inconsistent.methods[1].readiness.canEnable = true;
  await assert.rejects(
    getAuthMethodSettings(mockedFetch([jsonResponse({ data: inconsistent })])),
    /unexpected settings response/i,
  );
});

test("change reason is required and bounded to 8–500 trimmed characters", () => {
  assert.equal(isValidChangeReason(""), false);
  assert.equal(isValidChangeReason("       "), false);
  assert.equal(isValidChangeReason("1234567"), false);
  assert.equal(isValidChangeReason("  12345678  "), true);
  assert.equal(isValidChangeReason("x".repeat(500)), true);
  assert.equal(isValidChangeReason("x".repeat(501)), false);
});

test("PATCH sends complete strict API fields, revision and trimmed reason", async () => {
  const fixture = settingsFixture();
  const payload = buildAuthMethodPatchPayload(fixture.revision, fixture.methods, "  Planned security review  ");
  assert.deepEqual(payload, {
    expectedRevision: 9,
    methods: [
      { methodId: "google", enabled: true, position: 0 },
      { methodId: "phone-otp", enabled: false, position: 1 },
      { methodId: "email-otp", enabled: false, position: 2 },
      { methodId: "apple", enabled: false, position: 3 },
    ],
    changeReason: "Planned security review",
  });
  assert.equal("readiness" in payload.methods[0], false);
  assert.equal("role" in payload, false);

  let capturedUrl: RequestInfo | URL = "";
  let capturedInit: RequestInit | undefined;
  const updated = { ...fixture, revision: 10 };
  const saved = await patchAuthMethodSettings(
    fixture.revision,
    fixture.methods,
    "Planned security review",
    mockedFetch([jsonResponse({ data: updated })], (url, init) => {
      capturedUrl = url;
      capturedInit = init;
    }),
  );

  assert.equal(capturedUrl, "/api/admin/auth-methods");
  assert.equal(capturedInit?.method, "PATCH");
  assert.equal(capturedInit?.cache, "no-store");
  assert.equal((capturedInit?.headers as Record<string, string>)["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(String(capturedInit?.body)), payload);
  assert.equal(saved.revision, 10);
});

test("PATCH rejects an invalid reason before making a request", async () => {
  await assert.rejects(
    patchAuthMethodSettings(9, settingsFixture().methods, "too short", mockedFetch([])),
    /8 and 500/i,
  );
});

test("401, 403, 409 and 503 retain status for UI-specific handling", async () => {
  for (const status of [401, 403, 409, 503]) {
    await assert.rejects(
      getAuthMethodSettings(mockedFetch([jsonResponse({ error: "Settings unavailable." }, status)])),
      (error: unknown) => error instanceof AuthMethodRequestError &&
        error.status === status &&
        error.message === getAuthMethodErrorMessage(status, "Settings unavailable."),
    );
  }
});

test("HTTP errors map to safe, actionable messages", () => {
  assert.match(getAuthMethodErrorMessage(401), /session has expired/i);
  assert.match(getAuthMethodErrorMessage(403), /permission/i);
  assert.match(getAuthMethodErrorMessage(409), /reloaded/i);
  assert.match(getAuthMethodErrorMessage(503), /temporarily unavailable/i);
  assert.equal(getAuthMethodErrorMessage(400, "Invalid method order"), "Invalid method order");
  assert.match(getAuthMethodErrorMessage(500), /could not be completed/i);
});
