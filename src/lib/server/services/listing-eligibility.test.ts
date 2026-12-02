import assert from "node:assert/strict";
import { test } from "node:test";
import { Types } from "mongoose";
import {
  evaluateListingEligibility,
  type ListingEligibilityInput,
  type ListingEligibilityReason,
} from "./listing-eligibility";

function eligibleInput(): ListingEligibilityInput {
  const productId = new Types.ObjectId();
  const categoryId = new Types.ObjectId();
  const sellerId = new Types.ObjectId();
  const shopId = new Types.ObjectId();

  return {
    listing: {
      productId,
      sellerId,
      shopId,
      status: "active",
    },
    product: {
      _id: productId,
      categoryId,
      status: "approved",
    },
    category: {
      _id: categoryId,
      isActive: true,
    },
    seller: {
      _id: sellerId,
      status: "approved",
    },
    shop: {
      _id: shopId,
      sellerId,
      status: "active",
    },
  };
}

function hasReason(input: ListingEligibilityInput, reason: ListingEligibilityReason): boolean {
  return evaluateListingEligibility(input).reasons.includes(reason);
}

test("allows a simple public listing with eligible product, category, seller and shop", () => {
  const result = evaluateListingEligibility(eligibleInput());
  assert.equal(result.eligible, true);
  assert.deepEqual(result.reasons, []);
});

test("fails closed when a required related snapshot is missing", () => {
  const input = eligibleInput();
  input.seller = null;
  input.shop = null;

  const result = evaluateListingEligibility(input);
  assert.equal(result.eligible, false);
  assert.ok(result.reasons.includes("seller-missing"));
  assert.ok(result.reasons.includes("shop-missing"));
});

test("rejects inactive or unapproved listing domain records", () => {
  const input = eligibleInput();
  input.listing!.status = "pendingReview";
  input.product!.status = "draft";
  input.category!.isActive = false;
  input.seller!.status = "suspended";
  input.shop!.status = "paused";

  const result = evaluateListingEligibility(input);
  assert.ok(result.reasons.includes("listing-not-active"));
  assert.ok(result.reasons.includes("product-not-approved"));
  assert.ok(result.reasons.includes("category-inactive"));
  assert.ok(result.reasons.includes("seller-not-approved"));
  assert.ok(result.reasons.includes("shop-not-active"));
});

test("rejects listing/product/seller/shop reference mismatches", () => {
  const input = eligibleInput();
  input.listing!.productId = new Types.ObjectId();
  input.listing!.sellerId = new Types.ObjectId();
  input.listing!.shopId = new Types.ObjectId();
  input.shop!.sellerId = new Types.ObjectId();
  input.product!.categoryId = new Types.ObjectId();

  const result = evaluateListingEligibility(input);
  assert.ok(result.reasons.includes("listing-product-mismatch"));
  assert.ok(result.reasons.includes("listing-seller-mismatch"));
  assert.ok(result.reasons.includes("listing-shop-mismatch"));
  assert.ok(result.reasons.includes("shop-seller-mismatch"));
  assert.ok(result.reasons.includes("product-category-mismatch"));
});

test("requires the exact approved brand and compatible category", () => {
  const input = eligibleInput();
  const brandId = new Types.ObjectId();
  input.product!.brandId = brandId;
  input.brand = {
    _id: brandId,
    status: "approved",
    categoryIds: [new Types.ObjectId()],
  };

  assert.ok(hasReason(input, "brand-category-mismatch"));

  input.brand.categoryIds = [input.product!.categoryId];
  input.brand.status = "draft";
  assert.ok(hasReason(input, "brand-not-approved"));

  input.brand.status = "approved";
  input.brand._id = new Types.ObjectId();
  assert.ok(hasReason(input, "brand-mismatch"));

  input.brand._id = brandId;
  input.brand = null;
  assert.ok(hasReason(input, "brand-missing"));
});

test("requires the exact approved attribute-set category and version", () => {
  const input = eligibleInput();
  const attributeSetId = new Types.ObjectId();
  input.product!.attributeSetId = attributeSetId;
  input.product!.attributeSetVersion = 3;
  input.product!.attributes = [{ key: "color" }];
  input.attributeSet = {
    _id: attributeSetId,
    categoryId: input.product!.categoryId,
    version: 3,
    status: "approved",
  };

  assert.equal(evaluateListingEligibility(input).eligible, true);

  input.attributeSet.version = 2;
  assert.ok(hasReason(input, "attribute-set-version-mismatch"));

  input.attributeSet.version = 3;
  input.attributeSet.categoryId = new Types.ObjectId();
  assert.ok(hasReason(input, "attribute-set-category-mismatch"));

  input.attributeSet.categoryId = input.product!.categoryId;
  input.attributeSet.status = "draft";
  assert.ok(hasReason(input, "attribute-set-not-approved"));

  input.attributeSet.status = "approved";
  input.attributeSet._id = new Types.ObjectId();
  assert.ok(hasReason(input, "attribute-set-mismatch"));

  input.attributeSet = null;
  assert.ok(hasReason(input, "attribute-set-missing"));
});

test("rejects product attribute values without a versioned set", () => {
  const input = eligibleInput();
  input.product!.attributes = [{ key: "color", value: "blue" }];
  assert.ok(hasReason(input, "product-attributes-without-set"));

  input.product!.attributes = [];
  input.product!.attributeSetVersion = 1;
  assert.ok(hasReason(input, "product-attributes-without-set"));
});

test("requires a variant to be approved and belong to the listing product", () => {
  const input = eligibleInput();
  const variantId = new Types.ObjectId();
  input.listing!.variantId = variantId;
  input.variant = {
    _id: variantId,
    productId: input.product!._id,
    status: "approved",
  };
  assert.equal(evaluateListingEligibility(input).eligible, true);

  input.variant.status = "draft";
  assert.ok(hasReason(input, "variant-not-approved"));

  input.variant.status = "approved";
  input.variant.productId = new Types.ObjectId();
  assert.ok(hasReason(input, "variant-product-mismatch"));

  input.variant.productId = input.product!._id;
  input.variant._id = new Types.ObjectId();
  assert.ok(hasReason(input, "variant-mismatch"));

  input.variant = null;
  assert.ok(hasReason(input, "variant-missing"));
});

test("rejects a variant snapshot when the listing is not variant-linked", () => {
  const input = eligibleInput();
  input.variant = {
    _id: new Types.ObjectId(),
    productId: input.product!._id,
    status: "approved",
  };
  assert.ok(hasReason(input, "variant-unexpected"));
});


test("private synthetic workspace is never public listing authority", () => {
  for (const field of ["seller", "shop"] as const) {
    const input = eligibleInput();
    input[field]!.syntheticWorkspace = true;
    const result = evaluateListingEligibility(input);
    assert.equal(result.eligible, false);
    assert.ok(result.reasons.includes("synthetic-workspace-excluded"));
  }
});
