import assert from "node:assert/strict";
import { test } from "node:test";
import { Types } from "mongoose";
import { Category } from "./category";

test("accepts a valid inactive root category", () => {
  const category = new Category({ name: "Home & Kitchen", slug: "home-kitchen" });

  assert.equal(category.validateSync(), undefined);
  assert.equal(category.isActive, false);
  assert.equal(category.parentId, null);
  assert.equal(category.sortOrder, 0);
});

test("requires a category name", () => {
  const category = new Category({ slug: "home-kitchen" });

  assert.ok(category.validateSync()?.errors.name);
});

test("rejects malformed slugs", () => {
  const category = new Category({ name: "Home", slug: "Home & Kitchen" });

  assert.ok(category.validateSync()?.errors.slug);
});

test("rejects negative or fractional display order", () => {
  const negative = new Category({ name: "Home", slug: "home", sortOrder: -1 });
  const fractional = new Category({ name: "Kitchen", slug: "kitchen", sortOrder: 1.5 });

  assert.ok(negative.validateSync()?.errors.sortOrder);
  assert.ok(fractional.validateSync()?.errors.sortOrder);
});

test("rejects a category that references itself as parent", () => {
  const category = new Category({ name: "Home", slug: "home" });
  category.parentId = new Types.ObjectId(category._id);

  assert.ok(category.validateSync()?.errors.parentId);
});
