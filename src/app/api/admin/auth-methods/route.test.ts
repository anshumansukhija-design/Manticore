import assert from "node:assert/strict";
import { test } from "node:test";
import { AUTH_METHOD_IDS } from "@/lib/server/models/auth-method-settings";
import type { CurrentAccount } from "@/lib/server/auth/current-account";
import type { AuthMethodReadiness } from "@/lib/server/auth/auth-method-readiness";
import { getAuthMethodSettingsSnapshot, type AuthMethodSettingsSnapshotRepository, type AuthMethodSettingsSnapshotResult, type AuthMethodSettingsUpdateResult } from "@/lib/server/services/auth-method-settings-service";
import { createAuthMethodSettingsHandlers } from "./route";
import { STEP_UP_PROOF_COOKIE } from "@/lib/server/auth/admin-step-up-http";

const origin = "https://example.test";
const proof = "b".repeat(64);

const adminId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const adminAccount: CurrentAccount = {
  id: adminId,
  email: "admin@example.test",
  status: "active",
  grants: [{
    userId: adminId,
    role: "admin",
    status: "active",
    scopeId: null,
  }],
};
const customerAccount: CurrentAccount = {
  ...adminAccount,
  grants: [],
};

const methods = AUTH_METHOD_IDS.map((methodId, position) => ({
  methodId,
  enabled: false,
  position,
}));

const readiness: AuthMethodReadiness[] = AUTH_METHOD_IDS.map((methodId) => ({
  methodId,
  credentialsPresent: false,
  missingEnvironment: ["AUTH_" + methodId.toUpperCase().replaceAll("-", "_") + "_SECRET"],
  integrationAvailable: methodId === "google" || methodId === "apple",
  canEnable: false,
  blockers: [],
}));

const snapshot: AuthMethodSettingsSnapshotResult = {
  ok: true,
  snapshot: { revision: 7, methods },
};

function responseResult(
  revision: number,
  resultMethods = methods,
): AuthMethodSettingsUpdateResult {
  return { ok: true, revision, methods: resultMethods };
}

function handlers(options: {
  account?: CurrentAccount | null;
  snapshot?: AuthMethodSettingsSnapshotResult;
  update?: AuthMethodSettingsUpdateResult;
  readiness?: AuthMethodReadiness[];
  onUpdate?: (input: unknown) => void;
} = {}) {
  return createAuthMethodSettingsHandlers({
    getAccount: async () => options.account === undefined ? adminAccount : options.account,
    getSnapshot: async () => options.snapshot ?? snapshot,
    updateSettings: async (input) => {
      options.onUpdate?.(input);
      return options.update ?? responseResult(8);
    },
    getReadiness: () => options.readiness ?? readiness,
    getOrigin: () => origin,
  });
}

function patchRequest(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request(origin + "/api/admin/auth-methods", {
    method: "PATCH",
    headers: { "Content-Type": "application/json", origin, cookie: STEP_UP_PROOF_COOKIE + "=" + proof, ...headers },
    body: JSON.stringify(body),
  });
}

function patchBody(overrides: Record<string, unknown> = {}) {
  return {
    expectedRevision: 7,
    methods,
    changeReason: "Update authentication settings",
    ...overrides,
  };
}

test("GET requires a canonical active admin account", async () => {
  const unauthenticated = await handlers({ account: null }).GET();
  assert.equal(unauthenticated.status, 401);

  const forbidden = await handlers({ account: customerAccount }).GET();
  assert.equal(forbidden.status, 403);
});

test("GET returns current revision, all four methods and safe readiness", async () => {
  const response = await handlers().GET();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Cache-Control"), "no-store");

  const payload = await response.json() as {
    data: { revision: number; methods: Array<{ methodId: string; readiness: AuthMethodReadiness }> };
  };
  assert.equal(payload.data.revision, 7);
  assert.deepEqual(payload.data.methods.map((entry) => entry.methodId), [...AUTH_METHOD_IDS]);
  assert.equal(payload.data.methods.length, 4);
  assert.ok(payload.data.methods.every((entry) => typeof entry.readiness.canEnable === "boolean"));
  assert.equal(JSON.stringify(payload).includes("CLIENT_SECRET_VALUE"), false);
});

test("GET fails closed for unavailable or invalid snapshot data", async () => {
  const unavailable = await handlers({
    snapshot: { ok: false, code: "unavailable" },
  }).GET();
  assert.equal(unavailable.status, 503);

  const invalid = await handlers({
    snapshot: {
      ok: true,
      snapshot: {
        revision: 0,
        methods,
      },
    } as unknown as AuthMethodSettingsSnapshotResult,
  }).GET();
  assert.equal(invalid.status, 503);
});

test("PATCH rejects malformed JSON, unknown keys and duplicate method IDs", async () => {
  const api = handlers();
  const malformed = await api.PATCH(new Request(origin + "/api/admin/auth-methods", {
    method: "PATCH",
    headers: { "Content-Type": "application/json", origin },
    body: "{not-json",
  }));
  assert.equal(malformed.status, 400);

  const extra = await api.PATCH(patchRequest(patchBody({ clientRole: "admin" })));
  assert.equal(extra.status, 400);

  const duplicate = methods.map((entry) => ({ ...entry }));
  duplicate[1].methodId = duplicate[0].methodId;
  const invalidMethods = await api.PATCH(patchRequest(patchBody({ methods: duplicate })));
  assert.equal(invalidMethods.status, 400);
});

test("PATCH delegates validated settings and returns the complete response", async () => {
  let received: unknown;
  const api = handlers({
    onUpdate: (input) => { received = input; },
    update: responseResult(8),
  });
  const response = await api.PATCH(patchRequest(patchBody()));
  assert.equal(response.status, 200);

  const request = received as Record<string, unknown>;
  assert.equal(request.expectedRevision, 7);
  assert.equal(typeof request.requestId, "string");
  assert.equal(request.stepUpProof, proof);
  assert.equal(response.cookies.get(STEP_UP_PROOF_COOKIE)?.maxAge, 0);
  assert.match(request.requestId as string, /^[0-9a-f-]{36}$/i);
  assert.equal("userId" in request, false);
  assert.equal("role" in request, false);

  const payload = await response.json() as { data: { revision: number; methods: unknown[] } };
  assert.equal(payload.data.revision, 8);
  assert.equal(payload.data.methods.length, 4);
  assert.equal(JSON.stringify(payload).includes(proof), false);
});

test("PATCH maps revision conflicts and never bypasses the settings service", async () => {
  const conflict = await handlers({
    update: { ok: false, code: "conflict" },
  }).PATCH(patchRequest(patchBody()));
  assert.equal(conflict.status, 409);
  assert.equal(conflict.cookies.get(STEP_UP_PROOF_COOKIE)?.maxAge, 0);

  const forbidden = await handlers({
    update: { ok: false, code: "forbidden" },
  }).PATCH(patchRequest(patchBody()));
  assert.equal(forbidden.status, 403);
  assert.equal(forbidden.cookies.get(STEP_UP_PROOF_COOKIE)?.maxAge, 0);
});


test("snapshot service returns non-persisting all-disabled revision-1 defaults", async () => {
  let reads = 0;
  const repository: AuthMethodSettingsSnapshotRepository = {
    connect: async () => undefined,
    findSettings: async () => { reads += 1; return null; },
  };
  const result = await getAuthMethodSettingsSnapshot({ repository });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.snapshot.revision, 1);
  assert.deepEqual(result.snapshot.methods, methods);
  assert.equal(reads, 1);
});

test("snapshot service returns persisted settings and fails closed on corrupt or extra fields", async () => {
  const validRepository: AuthMethodSettingsSnapshotRepository = {
    connect: async () => undefined,
    findSettings: async () => ({ revision: 4, methods: methods.map((entry) => ({ ...entry, enabled: entry.methodId === "google" })) }),
  };
  const valid = await getAuthMethodSettingsSnapshot({ repository: validRepository });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.snapshot.revision, 4);
    assert.equal(valid.snapshot.methods[0].enabled, true);
  }

  const corruptRepository: AuthMethodSettingsSnapshotRepository = {
    connect: async () => undefined,
    findSettings: async () => ({ revision: 4, methods: methods.slice(0, 3) }),
  };
  assert.deepEqual(await getAuthMethodSettingsSnapshot({ repository: corruptRepository }), {
    ok: false,
    code: "unavailable",
  });

  const unexpectedFieldRepository: AuthMethodSettingsSnapshotRepository = {
    connect: async () => undefined,
    findSettings: async () => ({ revision: 4, methods, clientSecret: "must-not-escape" }),
  };
  const rejected = await getAuthMethodSettingsSnapshot({ repository: unexpectedFieldRepository });
  assert.deepEqual(rejected, { ok: false, code: "unavailable" });
  assert.equal(JSON.stringify(rejected).includes("must-not-escape"), false);
});

test("GET validates readiness catalogue and exposes only contract fields", async () => {
  const invalidReadiness = readiness.map((entry, index) =>
    index === 0 ? { ...entry, secretValue: "never-return-this" } : entry,
  ) as unknown as AuthMethodReadiness[];
  const response = await handlers({ readiness: invalidReadiness }).GET();
  assert.equal(response.status, 503);

  const validResponse = await handlers().GET();
  const payload = await validResponse.json() as { data: { revision: number; methods: Array<Record<string, unknown>> } };
  assert.deepEqual(Object.keys(payload), ["data"]);
  assert.deepEqual(Object.keys(payload.data).sort(), ["methods", "revision"]);
  for (const method of payload.data.methods) {
    assert.deepEqual(Object.keys(method).sort(), ["enabled", "methodId", "position", "readiness"]);
  }
  assert.equal(JSON.stringify(payload).includes("secretValue"), false);
});

test("PATCH rejects unauthenticated requests and maps service unavailability safely", async () => {
  const unauthenticated = await handlers({ account: null }).PATCH(patchRequest(patchBody()));
  assert.equal(unauthenticated.status, 401);

  const unavailable = await handlers({
    update: { ok: false, code: "unavailable" },
  }).PATCH(patchRequest(patchBody()));
  assert.equal(unavailable.status, 503);
  const payload = await unavailable.json() as { error: string };
  assert.deepEqual(Object.keys(payload), ["error"]);
  assert.equal(payload.error.includes("database"), false);
});


test("PATCH rejects missing malformed or duplicate proof and cross-site mutations before service", async () => {
  let calls = 0;
  const api = handlers({ onUpdate: () => { calls++; } });
  for (const cookie of ["", STEP_UP_PROOF_COOKIE + "=invalid",
    STEP_UP_PROOF_COOKIE + "=" + proof + "; " + STEP_UP_PROOF_COOKIE + "=" + proof]) {
    const denied = await api.PATCH(patchRequest(patchBody(), { cookie }));
    assert.equal(denied.status, 403);
    assert.equal(denied.cookies.get(STEP_UP_PROOF_COOKIE)?.maxAge, 0);
  }
  const foreignHeaders: Record<string, string>[] = [{ origin: "https://foreign.test" }, { origin: "" }, { "sec-fetch-site": "cross-site" }];
  for (const headers of foreignHeaders) {
    assert.equal((await api.PATCH(patchRequest(patchBody(), headers))).status, 403);
  }
  assert.equal((await api.PATCH(patchRequest(patchBody({ stepUpProof: proof })))).status, 400);
  assert.equal((await api.PATCH(patchRequest(patchBody({ changeReason: "x".repeat(17000) })))).status, 400);
  assert.equal(calls, 0);
});


test("PATCH forwards rollback revision only through the existing proof-gated service", async () => {
  let received: unknown;
  const api = handlers({ onUpdate: (input) => { received = input; } });
  assert.equal((await api.PATCH(patchRequest(patchBody({ rollbackRevision: 3 }), { cookie: "" }))).status, 403);
  assert.equal(received, undefined);
  assert.equal((await api.PATCH(patchRequest(patchBody({ rollbackRevision: 0 })))).status, 400);
  assert.equal((await api.PATCH(patchRequest(patchBody({ rollbackRevision: 3 })))).status, 200);
  assert.equal((received as unknown as Record<string, unknown>).rollbackRevision, 3);
  assert.equal((received as unknown as Record<string, unknown>).stepUpProof, proof);
});
