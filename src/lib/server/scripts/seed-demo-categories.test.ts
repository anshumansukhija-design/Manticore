import assert from "node:assert/strict";
import { test } from "node:test";
import {
  assertDemoSeedTarget,
  createDemoCategorySeed,
} from "./seed-demo-categories";

const localDevelopmentUri =
  "mongodb://manticore:local_password@127.0.0.1:27017/manticore?authSource=admin";

test("builds the deterministic synthetic category fixture with valid unique slugs", () => {
  const first = createDemoCategorySeed();
  const second = createDemoCategorySeed();

  assert.equal(first.length, 30);
  assert.deepEqual(first, second);
  assert.equal(new Set(first.map((category) => category.slug)).size, first.length);

  for (const [index, category] of first.entries()) {
    assert.match(category.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.equal(category.parentId, null);
    assert.equal(category.sortOrder, index);
    assert.equal(category.isActive, true);
    assert.match(category.description, /synthetic demo category/i);
  }
});

test("requires an explicit confirmation before seeding", () => {
  assert.throws(
    () => assertDemoSeedTarget(localDevelopmentUri, false),
    /--confirm-demo-seed/,
  );
});

test("requires a URI and allows only loopback manticore development database", () => {
  assert.throws(() => assertDemoSeedTarget(undefined, true), /MONGODB_URI is required/);
  assert.throws(
    () => assertDemoSeedTarget("mongodb://db.example.com:27017/manticore", true),
    /loopback host/,
  );
  assert.throws(
    () => assertDemoSeedTarget("mongodb://127.0.0.1:27017/manticore_test", true),
    /exact \/manticore database/,
  );
  assert.throws(
    () => assertDemoSeedTarget("mongodb+srv://cluster.example.com/manticore", true),
    /loopback host/,
  );
  assert.doesNotThrow(() => assertDemoSeedTarget(localDevelopmentUri, true));
});
