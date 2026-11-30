import assert from "node:assert/strict";
import { test } from "node:test";
import { authConfig } from "./auth-config";

test("Auth.js scaffold has no enabled provider or account/role flow", () => {
  assert.deepEqual(authConfig.providers, []);
  assert.equal(authConfig.callbacks, undefined);
  assert.equal(authConfig.adapter, undefined);
  assert.equal(authConfig.events, undefined);
});
