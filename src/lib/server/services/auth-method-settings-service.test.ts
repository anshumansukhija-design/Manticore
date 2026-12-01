import assert from "node:assert/strict";
import { test } from "node:test";
import { AUTH_METHOD_IDS } from "../models/auth-method-settings";
import type { AuthMethodReadiness } from "../auth/auth-method-readiness";
import type { TrustedAccessGrant } from "../auth/authorization-policy";
import {
  updateAuthMethodSettings,
  digestAuthMethodSettingsCommand,
  type AuthMethodSettingsServiceRepository,
} from "./auth-method-settings-service";
import type { AuthMethodSettingsCommand, AuthMethodSettingsEntry } from "../auth/auth-method-settings-command";
import type { ClientSession } from "mongoose";

const adminId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const adminGrant: TrustedAccessGrant = {
  userId: adminId,
  role: "admin",
  status: "active",
  scopeId: null,
};

const readiness: AuthMethodReadiness[] = AUTH_METHOD_IDS.map((methodId) => ({
  methodId,
  credentialsPresent: true,
  missingEnvironment: [],
  integrationAvailable: true,
  canEnable: true,
  blockers: [],
}));

const methods: AuthMethodSettingsEntry[] = AUTH_METHOD_IDS.map((methodId, position) => ({
  methodId,
  enabled: methodId === "google",
  position,
}));

type FakeSession = {
  revision: number;
  methods: AuthMethodSettingsEntry[];
  audit: Array<{ actorUserId: string; reason: string; requestId: string | null }>;
};

function fakeRepository(
  options: {
    admin?: { accountStatus: string; grants: TrustedAccessGrant[] } | null;
    revision?: number;
    compareAndSetFails?: boolean;
    auditFails?: boolean;
  } = {},
): { repository: AuthMethodSettingsServiceRepository; state: () => FakeSession } {
  let committed: FakeSession = {
    revision: options.revision ?? 1,
    methods: methods.map((entry) => ({ ...entry, enabled: false })),
    audit: [],
  };

  const repository: AuthMethodSettingsServiceRepository = {
    connect: async () => undefined,
    runTransaction: async <T>(work: (session: ClientSession) => Promise<T>) => {
      const working: FakeSession = {
        revision: committed.revision,
        methods: committed.methods.map((entry) => ({ ...entry })),
        audit: [...committed.audit],
      };
      const result = await work(working as unknown as ClientSession);
      committed = working;
      return result;
    },
    findActiveAdmin: async () => options.admin === undefined
      ? { accountStatus: "active", grants: [adminGrant] }
      : options.admin,
    ensureSettings: async (session) => {
      const state = session as unknown as FakeSession;
      return { revision: state.revision, methods: state.methods };
    },
    compareAndSet: async (session, command: AuthMethodSettingsCommand) => {
      if (options.compareAndSetFails) return null;
      const state = session as unknown as FakeSession;
      if (state.revision !== command.expectedRevision) return null;
      state.methods = command.update.$set.methods;
      state.revision = command.update.$set.revision;
      return { revision: state.revision, methods: state.methods };
    },
    appendAudit: async (session, input) => {
      if (options.auditFails) throw new Error("audit storage failure");
      (session as unknown as FakeSession).audit.push(input);
    },
  };

  return { repository, state: () => committed };
}

function request(overrides: Record<string, unknown> = {}) {
  return {
    expectedRevision: 1,
    methods,
    changeReason: "Enable configured Google sign in",
    requestId: "auth-method-test-1",
    stepUpProof: "b".repeat(64),
    ...overrides,
  };
}

function dependencies(repository: AuthMethodSettingsServiceRepository, overrides: {
  userId?: unknown;
  readiness?: AuthMethodReadiness[];
} = {}) {
  return {
    resolveSession: async () => ({ userId: "userId" in overrides ? overrides.userId : adminId, sessionId: "c".repeat(64) }),
    repository,
    getReadiness: () => overrides.readiness ?? readiness,
    consumeStepUp: async () => true,
  };
}

test("updates settings and appends audit in the same transaction", async () => {
  const fake = fakeRepository();
  const result = await updateAuthMethodSettings(request(), dependencies(fake.repository));

  assert.deepEqual(result, { ok: true, revision: 2, methods });
  assert.equal(fake.state().revision, 2);
  assert.deepEqual(fake.state().audit, [{
    actorUserId: adminId,
    reason: "Enable configured Google sign in",
    requestId: "auth-method-test-1",
    authSettingsTransition: {
      before: { revision: 1, methods: methods.map((entry) => ({ ...entry, enabled: false })) },
      after: { revision: 2, methods },
    },
  }]);
});

test("rejects missing session, non-admin and inactive account", async () => {
  const fake = fakeRepository();
  assert.deepEqual(
    await updateAuthMethodSettings(request(), dependencies(fake.repository, { userId: null })),
    { ok: false, code: "unauthenticated" },
  );

  const noAdmin = fakeRepository({ admin: null });
  assert.deepEqual(
    await updateAuthMethodSettings(request(), dependencies(noAdmin.repository)),
    { ok: false, code: "forbidden" },
  );

  const inactive = fakeRepository({ admin: { accountStatus: "suspended", grants: [adminGrant] } });
  assert.deepEqual(
    await updateAuthMethodSettings(request(), dependencies(inactive.repository)),
    { ok: false, code: "forbidden" },
  );
});

test("rejects stale revision and compare-and-set race", async () => {
  const stale = fakeRepository({ revision: 2 });
  assert.deepEqual(
    await updateAuthMethodSettings(request(), dependencies(stale.repository)),
    { ok: false, code: "conflict" },
  );

  const race = fakeRepository({ compareAndSetFails: true });
  assert.deepEqual(
    await updateAuthMethodSettings(request(), dependencies(race.repository)),
    { ok: false, code: "conflict" },
  );
  assert.equal(race.state().revision, 1);
  assert.equal(race.state().audit.length, 0);
});

test("rejects malformed method data, readiness and reason", async () => {
  const fake = fakeRepository();
  assert.deepEqual(
    await updateAuthMethodSettings(request({ unexpected: true }), dependencies(fake.repository)),
    { ok: false, code: "invalid" },
  );
  assert.deepEqual(
    await updateAuthMethodSettings(request({ changeReason: "bad" }), dependencies(fake.repository)),
    { ok: false, code: "invalid" },
  );

  const unready = readiness.map((item) =>
    item.methodId === "google" ? { ...item, canEnable: false } : item,
  );
  assert.deepEqual(
    await updateAuthMethodSettings(request(), dependencies(fake.repository, { readiness: unready })),
    { ok: false, code: "invalid" },
  );
  assert.equal(fake.state().revision, 1);
  assert.equal(fake.state().audit.length, 0);
});

test("audit failure rolls back settings mutation", async () => {
  const fake = fakeRepository({ auditFails: true });
  assert.deepEqual(
    await updateAuthMethodSettings(request(), dependencies(fake.repository)),
    { ok: false, code: "unavailable" },
  );
  assert.equal(fake.state().revision, 1);
  assert.ok(fake.state().methods.every((entry) => entry.enabled === false));
  assert.equal(fake.state().audit.length, 0);
});

test("never returns credential values or accepts them in settings", async () => {
  const fake = fakeRepository();
  const result = await updateAuthMethodSettings(request({
    methods: methods.map((entry) => ({ ...entry, clientSecret: "should-not-be-accepted" })),
  }), dependencies(fake.repository));

  assert.deepEqual(result, { ok: false, code: "invalid" });
  assert.equal(JSON.stringify(result).includes("should-not-be-accepted"), false);
});


test("denies settings writes without trusted step-up verification", async () => {
  const fake = fakeRepository();
  const deps = dependencies(fake.repository);
  assert.deepEqual(await updateAuthMethodSettings(request({ stepUpProof: undefined }), deps),
    { ok: false, code: "forbidden" });
  assert.deepEqual(await updateAuthMethodSettings(request(), { ...deps, consumeStepUp: async () => false }),
    { ok: false, code: "forbidden" });
  assert.deepEqual(await updateAuthMethodSettings(request(), {
    ...deps, resolveSession: async () => ({ userId: adminId, sessionId: null }),
  }), { ok: false, code: "forbidden" });
  assert.equal(fake.state().revision, 1);
  assert.equal(fake.state().audit.length, 0);
});


test("proof consumption binds the exact normalized command to the trusted session", async () => {
  const fake = fakeRepository();
  const command: AuthMethodSettingsCommand = {
    expectedRevision: 1,
    update: { $set: { methods, revision: 2, updatedBy: adminId, changeReason: "Enable configured Google sign in" } },
  };
  const digest = digestAuthMethodSettingsCommand(command);
  assert.match(digest, /^[a-f0-9]{64}$/);
  assert.equal(digest, digestAuthMethodSettingsCommand({
    ...command, update: { $set: { ...command.update.$set, methods: [...methods].reverse() } },
  }));
  assert.notEqual(digest, digestAuthMethodSettingsCommand({ ...command, expectedRevision: 2 }));
  assert.notEqual(digest, digestAuthMethodSettingsCommand({
    ...command, update: { $set: { ...command.update.$set, changeReason: "A different reason" } },
  }));
  const result = await updateAuthMethodSettings(request(), {
    ...dependencies(fake.repository),
    consumeStepUp: async (binding) => {
      assert.deepEqual(binding, {
        actorId: adminId, sessionId: "c".repeat(64), proof: "b".repeat(64),
        action: "auth.methods.update", commandDigest: digest,
      });
      return true;
    },
  });
  assert.equal(result.ok, true);
});


test("rollback requires the exact recorded older snapshot and binds its source to the step-up digest", async () => {
  const fake = fakeRepository({ revision: 3 });
  const recorded = { revision: 1, methods: methods.map((entry) => ({ ...entry, enabled: false })) };
  const repo = { ...fake.repository, readRecordedRevision: async () => recorded };
  const input = request({ expectedRevision: 3, rollbackRevision: 1, methods: recorded.methods });
  const deps = dependencies(repo);
  for (const invalid of [
    { ...input, rollbackRevision: 3 },
    { ...input, rollbackRevision: 2 },
    { ...input, methods },
  ]) {
    assert.deepEqual(await updateAuthMethodSettings(invalid, {
      ...deps, consumeStepUp: async () => { throw new Error("invalid rollback must not consume proof"); },
    }), { ok: false, code: "invalid" });
  }
  assert.deepEqual(await updateAuthMethodSettings(input, dependencies(fake.repository)), { ok: false, code: "invalid" });
  const command: AuthMethodSettingsCommand = { expectedRevision: 3, rollbackRevision: 1, update: {
    $set: { methods: recorded.methods, revision: 4, updatedBy: adminId, changeReason: input.changeReason },
  }};
  const { rollbackRevision: _source, ...ordinary } = command;
  void _source;
  assert.notEqual(digestAuthMethodSettingsCommand(command), digestAuthMethodSettingsCommand(ordinary));
  assert.deepEqual(await updateAuthMethodSettings(input, { ...deps, consumeStepUp: async () => false }), { ok: false, code: "forbidden" });
  assert.equal(fake.state().revision, 3);
  const result = await updateAuthMethodSettings(input, { ...deps, consumeStepUp: async (binding) => {
    assert.equal(binding.commandDigest, digestAuthMethodSettingsCommand(command));
    return true;
  }});
  assert.equal(result.ok, true);
  assert.equal(fake.state().revision, 4);
  assert.equal((fake.state().audit[0] as { restoredFromRevision?: number }).restoredFromRevision, 1);
});
