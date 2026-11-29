import assert from "node:assert/strict";
import { after, test } from "node:test";
import mongoose from "mongoose";
import { Category } from "../models/category";
import { connectToDatabase } from "../db";
import { getPublicCategoryTree } from "./category-service";

const testSlugs = [
  "db3d-test-root",
  "db3d-test-child",
  "db3d-test-leaf",
  "db3d-test-hidden",
  "db3d-test-hidden-child",
];

function assertSafeTestDatabase(uri: string): void {
  let parsed: URL;

  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("Integration test requires a valid MongoDB URI");
  }

  const loopbackHosts = ["localhost", "127.0.0.1", "[::1]"];

  if (
    parsed.protocol !== "mongodb:" ||
    !loopbackHosts.includes(parsed.hostname) ||
    parsed.pathname !== "/manticore_test"
  ) {
    throw new Error(
      "Integration test is restricted to a loopback MongoDB host and the manticore_test database",
    );
  }
}

function findBySlug(
  nodes: Awaited<ReturnType<typeof getPublicCategoryTree>>,
  slug: string,
): (typeof nodes)[number] | undefined {
  const pending = [...nodes];

  while (pending.length > 0) {
    const node = pending.pop();

    if (!node) {
      continue;
    }

    if (node.slug === slug) {
      return node;
    }

    for (const child of node.children) {
      pending.push(child);
    }
  }

  return undefined;
}

test("persists categories and reads the active public tree from MongoDB", async () => {
  const uri = process.env.MONGODB_URI;
  assert.ok(uri, "MONGODB_URI must be set for the integration test");
  assertSafeTestDatabase(uri);

  await connectToDatabase();

  try {
    await Category.init();
    await Category.deleteMany({ slug: { $in: testSlugs } });

    const root = await Category.create({
      name: "DB-3D test root",
      slug: testSlugs[0],
      isActive: true,
    });
    const child = await Category.create({
      name: "DB-3D test child",
      slug: testSlugs[1],
      parentId: root._id,
      isActive: true,
      sortOrder: 1,
    });
    await Category.create({
      name: "DB-3D test leaf",
      slug: testSlugs[2],
      parentId: child._id,
      isActive: true,
    });
    const hidden = await Category.create({
      name: "DB-3D test hidden",
      slug: testSlugs[3],
      parentId: root._id,
      isActive: false,
    });
    await Category.create({
      name: "DB-3D test hidden child",
      slug: testSlugs[4],
      parentId: hidden._id,
      isActive: true,
    });

    const tree = await getPublicCategoryTree({ maxNodes: 100 });
    const publicRoot = findBySlug(tree, testSlugs[0]);

    assert.ok(publicRoot, "persisted active root should appear in the tree");
    assert.equal(publicRoot.children.length, 1);
    assert.equal(publicRoot.children[0]?.slug, testSlugs[1]);
    assert.equal(publicRoot.children[0]?.children[0]?.slug, testSlugs[2]);
    assert.equal(findBySlug(tree, testSlugs[3]), undefined);
    assert.equal(findBySlug(tree, testSlugs[4]), undefined);
  } finally {
    await Category.deleteMany({ slug: { $in: testSlugs } });
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
});

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});
