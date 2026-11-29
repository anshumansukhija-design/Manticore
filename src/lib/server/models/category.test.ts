import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose, { Types } from "mongoose";
import { Category } from "./category";

function hasValidationErrorAt(error: unknown, path: string): boolean {
  return error instanceof mongoose.Error.ValidationError && path in error.errors;
}

test("accepts a valid inactive root category", async () => {
  const category = new Category({ name: "Home & Kitchen", slug: "home-kitchen" });

  await category.validate();
  assert.equal(category.isActive, false);
  assert.equal(category.parentId, null);
  assert.equal(category.sortOrder, 0);
});

test("requires a category name", async () => {
  const category = new Category({ slug: "home-kitchen" });

  await assert.rejects(category.validate(), (error: unknown) => hasValidationErrorAt(error, "name"));
});

test("rejects malformed slugs", async () => {
  const category = new Category({ name: "Home", slug: "Home & Kitchen" });

  await assert.rejects(category.validate(), (error: unknown) => hasValidationErrorAt(error, "slug"));
});

test("rejects negative or fractional display order", async () => {
  const negative = new Category({ name: "Home", slug: "home", sortOrder: -1 });
  const fractional = new Category({ name: "Kitchen", slug: "kitchen", sortOrder: 1.5 });

  await assert.rejects(negative.validate(), (error: unknown) => hasValidationErrorAt(error, "sortOrder"));
  await assert.rejects(fractional.validate(), (error: unknown) => hasValidationErrorAt(error, "sortOrder"));
});

test("rejects a category that references itself as parent", async () => {
  const category = new Category({ name: "Home", slug: "home" });
  category.parentId = new Types.ObjectId(category._id);

  await assert.rejects(category.validate(), (error: unknown) => hasValidationErrorAt(error, "parentId"));
});
