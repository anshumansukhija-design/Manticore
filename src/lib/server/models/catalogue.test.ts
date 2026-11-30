import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose, { Types } from "mongoose";
import { Listing, Product, ProductVariant } from "./catalogue";
import { Brand } from "./brand";

function hasValidationErrorAt(error: unknown, path: string): boolean {
  return error instanceof mongoose.Error.ValidationError && path in error.errors;
}

function productInput() {
  return {
    name: "Example canonical product",
    slug: "example-canonical-product",
    categoryId: new Types.ObjectId(),
  };
}

function variantInput() {
  return {
    productId: new Types.ObjectId(),
    label: "Blue / Medium",
    variantKey: " color-blue-size-medium ",
    attributes: [
      { key: "Color", value: " Blue " },
      { key: "Size", value: " Medium " },
    ],
  };
}

function listingInput() {
  return {
    productId: new Types.ObjectId(),
    sellerId: new Types.ObjectId(),
    shopId: new Types.ObjectId(),
    sellerSku: " sku-001 ",
    priceMinor: 129900,
    currency: "inr",
  };
}

test("Product is canonical and defaults to draft", async () => {
  const product = new Product(productInput());
  await product.validate();

  assert.equal(product.status, "draft");
  assert.equal(product.slug, "example-canonical-product");
  assert.equal("sellerId" in product, false);
  assert.equal("shopId" in product, false);
  assert.equal("priceMinor" in product, false);
});

test("Product stores typed attributes against an explicit attribute-set version", async () => {
  const product = new Product({
    ...productInput(),
    attributeSetId: new Types.ObjectId(),
    attributeSetVersion: 2,
    attributes: [
      { key: "Color", type: "enum", enumValue: "Blue" },
      { key: "Weight", type: "number", numberValue: 1.25 },
      { key: "Waterproof", type: "boolean", booleanValue: false },
      { key: "Model-name", type: "text", textValue: "Example model" },
    ],
  });
  await product.validate();

  assert.equal(product.attributeSetVersion, 2);
  assert.equal(product.attributes[0].key, "color");
  assert.equal(product.attributes[2].booleanValue, false);
  assert.equal(product.attributes.length, 4);
});

test("Product attribute values require both set ID and version", async () => {
  const valuesWithoutSet = new Product({
    ...productInput(),
    attributes: [{ key: "color", type: "enum", enumValue: "Blue" }],
  });
  await assert.rejects(valuesWithoutSet.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributeSetId"),
  );

  const setWithoutVersion = new Product({
    ...productInput(),
    attributeSetId: new Types.ObjectId(),
  });
  await assert.rejects(setWithoutVersion.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributeSetVersion"),
  );
});

test("Product rejects mismatched or multiple typed attribute values", async () => {
  const mismatchedType = new Product({
    ...productInput(),
    attributeSetId: new Types.ObjectId(),
    attributeSetVersion: 1,
    attributes: [{ key: "weight", type: "number", textValue: "heavy" }],
  });
  await assert.rejects(mismatchedType.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributes"),
  );

  const multipleValues = new Product({
    ...productInput(),
    attributeSetId: new Types.ObjectId(),
    attributeSetVersion: 1,
    attributes: [{ key: "color", type: "enum", enumValue: "Blue", textValue: "Blue" }],
  });
  await assert.rejects(multipleValues.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributes"),
  );
});

test("Product rejects duplicate attribute keys and invalid set versions", async () => {
  const duplicateKeys = new Product({
    ...productInput(),
    attributeSetId: new Types.ObjectId(),
    attributeSetVersion: 1,
    attributes: [
      { key: "Color", type: "text", textValue: "Blue" },
      { key: "color", type: "text", textValue: "Navy" },
    ],
  });
  await assert.rejects(duplicateKeys.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributes"),
  );

  const fractionalVersion = new Product({
    ...productInput(),
    attributeSetId: new Types.ObjectId(),
    attributeSetVersion: 1.5,
  });
  await assert.rejects(fractionalVersion.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributeSetVersion"),
  );
});

test("Product requires category and rejects malformed slug", async () => {
  const missingCategory = new Product({ name: "Example", slug: "example" });
  await assert.rejects(missingCategory.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "categoryId"),
  );

  const malformedSlug = new Product({ ...productInput(), slug: "Bad slug" });
  await assert.rejects(malformedSlug.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "slug"),
  );
});

test("Product strict schema rejects seller-specific fields", () => {
  assert.throws(
    () => new Product({ ...productInput(), sellerId: new Types.ObjectId() }),
    /sellerId/,
  );
});

function brandInput() {
  return {
    name: "Example Brand",
    slug: " Example-Brand ",
    categoryIds: [new Types.ObjectId()],
  };
}

test("Brand normalizes slug, defaults to draft and keeps category associations", async () => {
  const brand = new Brand(brandInput());
  await brand.validate();

  assert.equal(brand.status, "draft");
  assert.equal(brand.slug, "example-brand");
  assert.equal(brand.categoryIds.length, 1);
  assert.equal("sellerId" in brand, false);
  assert.equal("isVerified" in brand, false);
});

test("Brand requires a name and rejects malformed slug", async () => {
  const missingName = new Brand({ slug: "example-brand" });
  await assert.rejects(missingName.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "name"),
  );

  const malformedSlug = new Brand({ ...brandInput(), slug: "Bad Brand!" });
  await assert.rejects(malformedSlug.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "slug"),
  );
});

test("Brand rejects duplicate category references", async () => {
  const categoryId = new Types.ObjectId();
  const duplicateCategories = new Brand({
    ...brandInput(),
    categoryIds: [categoryId, categoryId],
  });
  await assert.rejects(duplicateCategories.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "categoryIds"),
  );
});

test("Product brand reference is optional and accepts a Brand ObjectId", async () => {
  const withoutBrand = new Product(productInput());
  await withoutBrand.validate();
  assert.equal(withoutBrand.brandId, undefined);

  const withBrand = new Product({
    ...productInput(),
    brandId: new Types.ObjectId(),
  });
  await withBrand.validate();
  assert.equal(withBrand.brandId instanceof Types.ObjectId, true);
});

test("Brand strict schema rejects seller and verification claims", () => {
  assert.throws(
    () => new Brand({ ...brandInput(), sellerId: new Types.ObjectId() }),
    /sellerId/,
  );
  assert.throws(
    () => new Brand({ ...brandInput(), isVerified: true }),
    /isVerified/,
  );
});

test("ProductVariant is canonical, normalizes key and defaults to draft", async () => {
  const variant = new ProductVariant(variantInput());
  await variant.validate();

  assert.equal(variant.status, "draft");
  assert.equal(variant.variantKey, "color-blue-size-medium");
  assert.equal(variant.attributes[0].key, "color");
  assert.equal(variant.attributes[0].value, "Blue");
  assert.equal("priceMinor" in variant, false);
  assert.equal("sellerSku" in variant, false);
  assert.equal("stock" in variant, false);
});

test("ProductVariant requires product, label, key and attributes", async () => {
  const missingProduct = new ProductVariant({
    label: "Blue",
    variantKey: "blue",
    attributes: [{ key: "color", value: "blue" }],
  });
  await assert.rejects(missingProduct.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "productId"),
  );

  const missingLabel = new ProductVariant({
    productId: new Types.ObjectId(),
    variantKey: "blue",
    attributes: [{ key: "color", value: "blue" }],
  });
  await assert.rejects(missingLabel.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "label"),
  );

  const missingAttributes = new ProductVariant({
    productId: new Types.ObjectId(),
    label: "Blue",
    variantKey: "blue",
    attributes: [],
  });
  await assert.rejects(missingAttributes.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributes"),
  );
});

test("ProductVariant rejects malformed keys and duplicate attribute keys", async () => {
  const malformedKey = new ProductVariant({ ...variantInput(), variantKey: "Blue Medium" });
  await assert.rejects(malformedKey.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "variantKey"),
  );

  const duplicateAttributes = new ProductVariant({
    ...variantInput(),
    attributes: [
      { key: "color", value: "blue" },
      { key: "Color", value: "navy" },
    ],
  });
  await assert.rejects(duplicateAttributes.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "attributes"),
  );
});

test("ProductVariant strict schema rejects seller pricing and inventory", () => {
  assert.throws(
    () => new ProductVariant({ ...variantInput(), priceMinor: 999 }),
    /priceMinor/,
  );
  assert.throws(
    () => new ProductVariant({ ...variantInput(), stock: 10 }),
    /stock/,
  );
});

test("Listing is seller-owned offer and defaults to draft", async () => {
  const listing = new Listing({
    ...listingInput(),
    variantId: new Types.ObjectId(),
  });
  await listing.validate();

  assert.equal(listing.status, "draft");
  assert.equal(listing.condition, "new");
  assert.equal(listing.sellerSku, "SKU-001");
  assert.equal(listing.priceMinor, 129900);
  assert.equal(listing.currency, "INR");
  assert.equal(listing.variantId instanceof Types.ObjectId, true);
  assert.equal("name" in listing, false);
});

test("Listing rejects fractional price and invalid currency", async () => {
  const fractional = new Listing({ ...listingInput(), priceMinor: 1299.5 });
  await assert.rejects(fractional.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "priceMinor"),
  );

  const invalidCurrency = new Listing({ ...listingInput(), currency: "US dollars" });
  await assert.rejects(invalidCurrency.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "currency"),
  );
});

test("Listing strict schema rejects canonical product fields", () => {
  assert.throws(
    () => new Listing({ ...listingInput(), name: "Should not be copied here" }),
    /name/,
  );
});

test("schema declares unique product slug, variant key and shop-scoped seller SKU", () => {
  const brandIndexes = Brand.schema.indexes();
  const productIndexes = Product.schema.indexes();
  const variantIndexes = ProductVariant.schema.indexes();
  const listingIndexes = Listing.schema.indexes();

  assert.ok(brandIndexes.some(([keys, options]) =>
    keys.slug === 1 && options.unique === true,
  ));
  assert.ok(productIndexes.some(([keys, options]) =>
    keys.slug === 1 && options.unique === true,
  ));
  const productTextIndexes = productIndexes.filter(([keys]) =>
    Object.values(keys).includes("text"),
  );
  assert.equal(productTextIndexes.length, 1);
  assert.deepEqual(productTextIndexes[0]?.[0], { name: "text", description: "text" });
  assert.equal(productTextIndexes[0]?.[1].name, "product_name_description_text");
  assert.ok(variantIndexes.some(([keys, options]) =>
    keys.productId === 1 && keys.variantKey === 1 && options.unique === true,
  ));
  assert.ok(listingIndexes.some(([keys, options]) =>
    keys.shopId === 1 && keys.sellerSku === 1 && options.unique === true,
  ));
});
