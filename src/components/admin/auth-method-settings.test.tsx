import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  AuthMethodRequestError,
  buildAuthMethodPatchPayload,
  getAuthMethodErrorMessage,
  AuthMethodSettings,
  getAuthMethodSettings,
  isAuthMethodToggleDisabled,
  isAuthMethodEditingDisabled,
  isValidChangeReason,
  patchAuthMethodSettings,
  saveAndRefreshAuthMethodSettings,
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
    patchAuthMethodSettings(9, settingsFixture().methods, "1234567", mockedFetch([])),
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


test("initial component render exposes an accessible loading state", () => {
  const markup = renderToStaticMarkup(createElement(AuthMethodSettings));
  assert.match(markup, /role="status"/);
  assert.match(markup, /Loading current authentication settings/);
});

test("blocked methods cannot be newly enabled but an enabled blocked method can be turned off", () => {
  assert.equal(isAuthMethodToggleDisabled(false, false, false), true);
  assert.equal(isAuthMethodToggleDisabled(false, true, false), false);
  assert.equal(isAuthMethodToggleDisabled(true, false, false), false);
  assert.equal(isAuthMethodToggleDisabled(true, true, true), true);
});

test("manual refresh locks every settings edit until the GET settles", () => {
  // The component uses this shared lock for method toggles, ordering,
  // the change-reason field, Cancel and Save. A pending GET therefore
  // cannot replace a newer edit because no edit can be made in flight.
  assert.equal(isAuthMethodEditingDisabled(true, false), true);
  assert.equal(isAuthMethodEditingDisabled(true, true), true);
  assert.equal(isAuthMethodEditingDisabled(false, false), false);

  assert.equal(isAuthMethodToggleDisabled(true, true, false, true), true);
  assert.equal(isAuthMethodToggleDisabled(false, true, false, true), true);
  assert.equal(isAuthMethodToggleDisabled(false, false, false, false), true);
  assert.equal(isAuthMethodToggleDisabled(true, false, false, false), false);
});

test("409 PATCH refreshes settings with a follow-up GET and marks conflict", async () => {
  const latest = settingsFixture();
  latest.revision = 10;
  latest.methods[0].enabled = false;
  let calls = 0;
  const fetcher = mockedFetch([
    jsonResponse({ error: "Settings revision is stale." }, 409),
    jsonResponse({ data: latest }),
  ], (_url, init) => {
    calls += 1;
    if (calls === 1) assert.equal(init?.method, "PATCH");
    if (calls === 2) assert.equal(init?.method, "GET");
  });

  const result = await saveAndRefreshAuthMethodSettings(
    9,
    settingsFixture().methods,
    "Approved security settings review",
    fetcher,
  );
  assert.equal(calls, 2);
  assert.equal(result.conflict, true);
  assert.equal(result.settings.revision, 10);
  assert.equal(result.settings.methods[0].enabled, false);
});

test("HTTP errors map to safe, actionable messages", () => {
  assert.match(getAuthMethodErrorMessage(401), /session has expired/i);
  assert.match(getAuthMethodErrorMessage(403), /permission/i);
  assert.match(getAuthMethodErrorMessage(409), /reloaded/i);
  const ambiguous503 = getAuthMethodErrorMessage(503);
  assert.match(ambiguous503, /could not confirm the result/i);
  assert.match(ambiguous503, /refresh authentication settings/i);
  assert.doesNotMatch(ambiguous503, /no changes were saved/i);
  assert.equal(getAuthMethodErrorMessage(400, "Invalid method order"), "Invalid method order");
  assert.match(getAuthMethodErrorMessage(500), /could not be completed/i);
});
