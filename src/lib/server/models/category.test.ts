import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose, { Types } from "mongoose";
import { Category } from "./category";
import { CategoryAttributeSet } from "./category-attributes";

function hasValidationErrorAt(error: unknown, path: string): boolean {
  return error instanceof mongoose.Error.ValidationError && path in error.errors;
}

function attributeSetInput() {
  return {
    categoryId: new Types.ObjectId(),
    version: 1,
    attributes: [
      {
        key: "Color",
        label: "Color",
        type: "enum",
        required: true,
        searchable: true,
        filterable: true,
        allowedValues: ["Blue", "Black"],
      },
      {
        key: "Weight",
        label: "Weight",
        type: "number",
        unit: "kg",
      },
    ],
  };
}

test("CategoryAttributeSet normalizes keys and defaults to draft", async () => {
  const attributeSet = new CategoryAttributeSet(attributeSetInput());
  await attributeSet.validate();

  assert.equal(attributeSet.status, "draft");
  assert.equal(attributeSet.version, 1);
  assert.equal(attributeSet.attributes[0].key, "color");
  assert.equal(attributeSet.attributes[0].allowedValues.length, 2);
  assert.equal(attributeSet.attributes[1].unit, "kg");
});

test("CategoryAttributeSet requires category, positive integer version and attributes", async () => {
  const missingCategory = new CategoryAttributeSet({
    version: 1,
    attributes: [{ key: "color", label: "Color", type: "text" }],
  });
  await assert.rejects(missingCategory.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "categoryId"),
  );

  const fractionalVersion = new CategoryAttributeSet({
    ...attributeSetInput(),
    version: 1.5,
  });
  await assert.rejects(fractionalVersion.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "version"),
  );

  const missingAttributes = new CategoryAttributeSet({
    categoryId: new Types.ObjectId(),
    version: 1,
    attributes: [],
  });
  await assert.rejects(missingAttributes.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributes"),
  );
});

test("CategoryAttributeSet validates unique keys and enum values", async () => {
  const duplicateKeys = new CategoryAttributeSet({
    ...attributeSetInput(),
    attributes: [
      { key: "Color", label: "Color", type: "text" },
      { key: "color", label: "Shade", type: "text" },
    ],
  });
  await assert.rejects(duplicateKeys.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributes"),
  );

  const emptyEnum = new CategoryAttributeSet({
    ...attributeSetInput(),
    attributes: [{ key: "color", label: "Color", type: "enum", allowedValues: [] }],
  });
  await assert.rejects(emptyEnum.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributes"),
  );

  const duplicateEnumValues = new CategoryAttributeSet({
    ...attributeSetInput(),
    attributes: [
      { key: "color", label: "Color", type: "enum", allowedValues: ["Blue", " Blue "] },
    ],
  });
  await assert.rejects(duplicateEnumValues.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributes"),
  );
});

test("CategoryAttributeSet restricts units to numeric attributes and values to enums", async () => {
  const textWithValues = new CategoryAttributeSet({
    ...attributeSetInput(),
    attributes: [{ key: "name", label: "Name", type: "text", allowedValues: ["A"] }],
  });
  await assert.rejects(textWithValues.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributes"),
  );

  const booleanWithUnit = new CategoryAttributeSet({
    ...attributeSetInput(),
    attributes: [{ key: "waterproof", label: "Waterproof", type: "boolean", unit: "kg" }],
  });
  await assert.rejects(booleanWithUnit.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributes"),
  );
});

test("CategoryAttributeSet declares unique category/version index", () => {
  const indexes = CategoryAttributeSet.schema.indexes();
  assert.ok(indexes.some(([keys, options]) =>
    keys.categoryId === 1 && keys.version === 1 && options.unique === true,
  ));
});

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
