import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCategoryTree, type CategoryTreeRecord } from "./category-tree";

function category(
  id: string,
  parentId: string | null = null,
  sortOrder = 0,
  name = id,
): CategoryTreeRecord {
  return { id, parentId, name, slug: id, sortOrder, isActive: false };
}

test("builds a multi-level category tree and keeps inactive nodes", () => {
  const tree = buildCategoryTree(
    [category("root"), category("child", "root"), category("grandchild", "child")],
    { maxNodes: 10 },
  );

  assert.equal(tree.length, 1);
  assert.equal(tree[0]?.children[0]?.children[0]?.id, "grandchild");
  assert.equal(tree[0]?.isActive, false);
});

test("supports deep trees without a fixed depth or recursive call stack", () => {
  const depth = 3000;
  const records = Array.from({ length: depth }, (_, index) =>
    category(String(index), index === 0 ? null : String(index - 1)),
  );
  const tree = buildCategoryTree(records, { maxNodes: depth });

  let current = tree[0];
  let visited = 0;

  while (current) {
    visited += 1;
    current = current.children[0];
  }

  assert.equal(visited, depth);
});

test("rejects duplicate category IDs", () => {
  assert.throws(
    () => buildCategoryTree([category("same"), category("same")], { maxNodes: 5 }),
    /Duplicate category ID/,
  );
});

test("rejects missing parent references", () => {
  assert.throws(
    () => buildCategoryTree([category("child", "missing")], { maxNodes: 5 }),
    /Missing parent category/,
  );
});

test("rejects self-parenting", () => {
  assert.throws(
    () => buildCategoryTree([category("same", "same")], { maxNodes: 5 }),
    /own parent/,
  );
});

test("rejects indirect ancestor cycles", () => {
  assert.throws(
    () =>
      buildCategoryTree(
        [category("a", "b"), category("b", "c"), category("c", "a")],
        { maxNodes: 5 },
      ),
    /cycle detected/,
  );
});

test("enforces the explicit node budget without imposing a depth limit", () => {
  assert.throws(
    () => buildCategoryTree([category("a"), category("b")], { maxNodes: 1 }),
    /node budget/,
  );
});

test("sorts roots and siblings by display order, then name", () => {
  const tree = buildCategoryTree(
    [category("root-b", null, 1), category("root-a", null, 1), category("z", "root-a", 2), category("a", "root-a", 1)],
    { maxNodes: 10 },
  );

  assert.deepEqual(tree.map((node) => node.id), ["root-a", "root-b"]);
  assert.deepEqual(tree[0]?.children.map((node) => node.id), ["a", "z"]);
});
