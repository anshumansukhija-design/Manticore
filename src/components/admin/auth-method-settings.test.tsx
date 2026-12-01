import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  AuthMethodRequestError,
  buildAuthMethodPatchPayload,
  beginAuthMethodStepUp,
  previewAuthMethodSettings,
  getAuthMethodHistory,
  selectRecordedVersion,
  encodeStepUpDraft,
  restoreStepUpDraft,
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


test("step-up initiation posts the exact proposed change and only accepts the fixed Google destination", async () => {
  const fixture = settingsFixture();
  const payload = buildAuthMethodPatchPayload(9, fixture.methods, "Security settings review");
  const authorizationUrl = "https://accounts.google.com/o/oauth2/v2/auth?state=test";
  const destination = await beginAuthMethodStepUp(payload, mockedFetch([
    jsonResponse({ data: { authorizationUrl } }),
  ], (url, init) => {
    assert.equal(url, "/api/admin/auth-methods/step-up");
    assert.equal(init?.method, "POST");
    assert.equal(init?.credentials, "same-origin");
    assert.deepEqual(JSON.parse(String(init?.body)), payload);
  }));
  assert.equal(destination, authorizationUrl);
  for (const invalid of ["https://evil.test/o/oauth2/v2/auth", "https://accounts.google.com/other", "https://accounts.google.com/o/oauth2/v2/auth#fragment"]) {
    await assert.rejects(beginAuthMethodStepUp(payload, mockedFetch([
      jsonResponse({ data: { authorizationUrl: invalid } }),
    ])), /Invalid authorization destination/);
  }
});

test("returning drafts must be unexpired, revision matched and allowed by current readiness", () => {
  const fixture = settingsFixture();
  const proposed = fixture.methods.map((entry) => ({ ...entry, enabled: false }));
  const payload = buildAuthMethodPatchPayload(9, proposed, "Security settings review");
  const now = 123456789;
  const raw = encodeStepUpDraft(payload, now);
  assert.deepEqual(restoreStepUpDraft(raw, fixture, now + 1000), {
    settings: { revision: 9, methods: proposed }, changeReason: payload.changeReason,
  });
  assert.equal(restoreStepUpDraft(raw, fixture, now + 300000), null);
  assert.equal(restoreStepUpDraft(raw, { ...fixture, revision: 10 }, now), null);
  const blocked = { ...payload, methods: payload.methods.map((entry) =>
    entry.methodId === "phone-otp" ? { ...entry, enabled: true } : entry) };
  assert.equal(restoreStepUpDraft(encodeStepUpDraft(blocked, now), fixture, now), null);
  const duplicate = { ...payload, methods: payload.methods.map((entry) => ({ ...entry, position: 0 })) };
  assert.equal(restoreStepUpDraft(encodeStepUpDraft(duplicate, now), fixture, now), null);
  assert.equal(restoreStepUpDraft("invalid", fixture, now), null);
  assert.equal(raw.includes("readiness"), false);
  assert.equal(raw.includes("stepUpProof"), false);
});


test("rollback source is preserved in the draft and exact PATCH payload", async () => {
  const fixture = settingsFixture();
  const methods = fixture.methods.map((entry) => ({ ...entry, enabled: false }));
  const payload = buildAuthMethodPatchPayload(9, methods, "Restore recorded settings", 3);
  const now = 123456789;
  assert.equal(restoreStepUpDraft(encodeStepUpDraft(payload, now), fixture, now)?.rollbackRevision, 3);
  assert.equal(restoreStepUpDraft(encodeStepUpDraft({ ...payload, rollbackRevision: 9 }, now), fixture, now), null);
  await patchAuthMethodSettings(9, methods, payload.changeReason, mockedFetch([
    jsonResponse({ data: { revision: 10, methods } }),
  ], (_url, init) => assert.deepEqual(JSON.parse(String(init?.body)), payload)), 3);
});

test("preview rejects unexpected revisions, source or proposed settings", async () => {
  const fixture = settingsFixture();
  const proposed = fixture.methods.map((entry) => ({ ...entry, enabled: false }));
  const payload = buildAuthMethodPatchPayload(9, proposed, "Restore recorded settings", 3);
  const changes = fixture.methods.map((entry) => ({
    methodId: entry.methodId,
    before: { enabled: entry.enabled, position: entry.position, available: entry.enabled && entry.readiness.canEnable },
    after: { enabled: false, position: entry.position, available: false },
    changed: entry.enabled,
  }));
  const data = { currentRevision: 9, proposedRevision: 10, requiresFreshAuthentication: true, rollbackRevision: 3, changes };
  assert.deepEqual(await previewAuthMethodSettings(payload, fixture, mockedFetch([jsonResponse({ data })], (url, init) => {
    assert.equal(url, "/api/admin/auth-methods/preview");
    assert.deepEqual(JSON.parse(String(init?.body)), payload);
  })), data);
  for (const invalid of [
    { ...data, rollbackRevision: 4 },
    { ...data, proposedRevision: 11 },
    { ...data, changes: changes.map((entry) => ({ ...entry, after: { ...entry.after, available: true } })) },
  ]) await assert.rejects(previewAuthMethodSettings(payload, fixture, mockedFetch([jsonResponse({ data: invalid })])));
});

test("recorded history is validated and cannot restore a blocked provider", async () => {
  const fixture = settingsFixture();
  const methods = buildAuthMethodPatchPayload(9, fixture.methods, "Restore recorded settings").methods;
  const version = { revision: 3, methods };
  const item = {
    action: "auth.methods.updated", actorType: "user", actorUserId: "a".repeat(24),
    reason: "Historical settings change", createdAt: "2026-01-01T00:00:00.000Z",
    before: { ...version, revision: 2 }, after: version,
  };
  const data = { items: [item], nextBeforeRevision: null };
  assert.deepEqual(await getAuthMethodHistory(5, mockedFetch([jsonResponse({ data })], (url) => {
    assert.equal(url, "/api/admin/auth-methods/history?beforeRevision=5");
  })), data);
  assert.deepEqual(selectRecordedVersion(fixture, version), fixture);
  assert.equal(selectRecordedVersion(fixture, { ...version, revision: 9 }), null);
  assert.equal(selectRecordedVersion(fixture, { ...version, methods: methods.map((entry) => ({ ...entry, enabled: true })) }), null);
  await assert.rejects(getAuthMethodHistory(3, mockedFetch([jsonResponse({ data })])));
  await assert.rejects(getAuthMethodHistory(null, mockedFetch([jsonResponse({ data: { ...data, nextBeforeRevision: 3 } })])));
});
