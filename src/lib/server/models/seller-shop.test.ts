import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose, { Types } from "mongoose";
import { SellerProfile, Shop } from "./seller-shop";

function hasValidationErrorAt(error: unknown, path: string): boolean {
  return error instanceof mongoose.Error.ValidationError && path in error.errors;
}

function sellerInput() {
  return {
    displayName: "Example Seller",
    slug: "example-seller",
  };
}

function shopInput() {
  return {
    sellerId: new Types.ObjectId(),
    name: "Example Store",
    slug: "example-store",
  };
}

test("SellerProfile defaults to draft and preserves legacy unbound identity", async () => {
  const seller = new SellerProfile(sellerInput());
  await seller.validate();

  assert.equal(seller.status, "draft");
  assert.equal(seller.slug, "example-seller");
  assert.equal(seller.ownerUserId, null);
});

test("SellerProfile accepts a valid account owner and rejects malformed owner IDs", async () => {
  const ownedSeller = new SellerProfile({
    ...sellerInput(),
    ownerUserId: new Types.ObjectId(),
  });
  await ownedSeller.validate();
  assert.equal(ownedSeller.ownerUserId instanceof Types.ObjectId, true);

  const malformedOwner = new SellerProfile({
    ...sellerInput(),
    ownerUserId: "not-an-object-id",
  });
  await assert.rejects(malformedOwner.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "ownerUserId"),
  );
});

test("SellerProfile requires display name and rejects malformed slug", async () => {
  const missingName = new SellerProfile({ slug: "example-seller" });
  await assert.rejects(missingName.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "displayName"),
  );

  const malformedSlug = new SellerProfile({ ...sellerInput(), slug: "Example Seller" });
  await assert.rejects(malformedSlug.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "slug"),
  );
});

test("SellerProfile strict schema rejects account and shop fields", () => {
  assert.throws(
    () => new SellerProfile({ ...sellerInput(), ownerAccountId: new Types.ObjectId() }),
    /ownerAccountId/,
  );
  assert.throws(
    () => new SellerProfile({ ...sellerInput(), shopId: new Types.ObjectId() }),
    /shopId/,
  );
});

test("Shop requires SellerProfile reference and defaults to draft", async () => {
  const shop = new Shop(shopInput());
  await shop.validate();

  assert.equal(shop.status, "draft");
  assert.equal(shop.name, "Example Store");
  assert.equal(shop.sellerId instanceof Types.ObjectId, true);
});

test("Shop requires seller, name and valid slug", async () => {
  const missingSeller = new Shop({ name: "Example Store", slug: "example-store" });
  await assert.rejects(missingSeller.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "sellerId"),
  );

  const missingName = new Shop({ sellerId: new Types.ObjectId(), slug: "example-store" });
  await assert.rejects(missingName.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "name"),
  );

  const malformedSlug = new Shop({ ...shopInput(), slug: "Store Name" });
  await assert.rejects(malformedSlug.validate(), (error: unknown) =>
    hasValidationErrorAt(error, "slug"),
  );
});

test("Shop strict schema rejects seller profile fields", () => {
  assert.throws(
    () => new Shop({ ...shopInput(), displayName: "Not a shop field" }),
    /displayName/,
  );
});

test("seller profile and shop declare unique public slugs", () => {
  const sellerIndexes = SellerProfile.schema.indexes();
  const shopIndexes = Shop.schema.indexes();

  assert.ok(sellerIndexes.some(([keys, options]) =>
    keys.slug === 1 && options.unique === true,
  ));
  const uniqueOwnerIndex = sellerIndexes.find(([keys, options]) =>
    keys.ownerUserId === 1 && options.unique === true,
  );
  assert.ok(uniqueOwnerIndex);
  assert.deepEqual(uniqueOwnerIndex?.[1].partialFilterExpression, {
    ownerUserId: { $type: "objectId" },
  });
  assert.ok(shopIndexes.some(([keys, options]) =>
    keys.slug === 1 && options.unique === true,
  ));
  assert.ok(shopIndexes.some(([keys]) => keys.sellerId === 1 && keys.status === 1));
});
