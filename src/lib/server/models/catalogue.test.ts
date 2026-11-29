import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose, { Types } from "mongoose";
import { Listing, Product } from "./catalogue";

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

test("Listing is seller-owned offer and defaults to draft", async () => {
  const listing = new Listing(listingInput());
  await listing.validate();

  assert.equal(listing.status, "draft");
  assert.equal(listing.condition, "new");
  assert.equal(listing.sellerSku, "SKU-001");
  assert.equal(listing.priceMinor, 129900);
  assert.equal(listing.currency, "INR");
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

test("schema declares unique product slug and shop-scoped seller SKU", () => {
  const productIndexes = Product.schema.indexes();
  const listingIndexes = Listing.schema.indexes();

  assert.ok(productIndexes.some(([keys, options]) =>
    keys.slug === 1 && options.unique === true,
  ));
  assert.ok(listingIndexes.some(([keys, options]) =>
    keys.shopId === 1 && keys.sellerSku === 1 && options.unique === true,
  ));
});
