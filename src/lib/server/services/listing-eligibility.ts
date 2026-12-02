import "server-only";

import { Types } from "mongoose";

export type ListingEligibilityReason =
  | "listing-missing"
  | "product-missing"
  | "category-missing"
  | "seller-missing"
  | "shop-missing"
  | "listing-not-active"
  | "product-not-approved"
  | "category-inactive"
  | "synthetic-workspace-excluded"
  | "seller-not-approved"
  | "shop-not-active"
  | "listing-product-mismatch"
  | "listing-seller-mismatch"
  | "listing-shop-mismatch"
  | "shop-seller-mismatch"
  | "product-category-mismatch"
  | "brand-missing"
  | "brand-mismatch"
  | "brand-not-approved"
  | "brand-category-mismatch"
  | "brand-unexpected"
  | "attribute-set-missing"
  | "attribute-set-mismatch"
  | "attribute-set-not-approved"
  | "attribute-set-category-mismatch"
  | "attribute-set-version-mismatch"
  | "product-attributes-without-set"
  | "attribute-set-unexpected"
  | "variant-missing"
  | "variant-mismatch"
  | "variant-not-approved"
  | "variant-product-mismatch"
  | "variant-unexpected";

export interface ListingEligibilityInput {
  listing: {
    _id?: unknown;
    productId: unknown;
    sellerId: unknown;
    shopId: unknown;
    variantId?: unknown;
    status: string;
  } | null;
  product: {
    _id: unknown;
    categoryId: unknown;
    brandId?: unknown;
    attributeSetId?: unknown;
    attributeSetVersion?: number;
    attributes?: unknown[];
    status: string;
  } | null;
  category: { _id: unknown; isActive: boolean } | null;
  seller: { _id: unknown; status: string; syntheticWorkspace?: unknown } | null;
  shop: { _id: unknown; sellerId: unknown; status: string; syntheticWorkspace?: unknown } | null;
  brand?: { _id: unknown; status: string; categoryIds?: unknown[] } | null;
  attributeSet?: {
    _id: unknown;
    categoryId: unknown;
    version: number;
    status: string;
  } | null;
  variant?: { _id: unknown; productId: unknown; status: string } | null;
}

export interface ListingEligibilityResult {
  eligible: boolean;
  reasons: ListingEligibilityReason[];
}

function idOf(value: unknown): string | null {
  if (typeof value === "string") return value.length > 0 ? value : null;
  if (value instanceof Types.ObjectId) return value.toHexString();
  if (value && typeof value === "object") {
    const record = value as { _id?: unknown; toHexString?: () => string };
    if (typeof record.toHexString === "function") return record.toHexString();
    if (record._id !== undefined) return idOf(record._id);
  }
  return null;
}

function sameId(left: unknown, right: unknown): boolean {
  const leftId = idOf(left);
  const rightId = idOf(right);
  return leftId !== null && rightId !== null && leftId === rightId;
}

export function evaluateListingEligibility(
  input: ListingEligibilityInput,
): ListingEligibilityResult {
  const reasons = new Set<ListingEligibilityReason>();
  const {
    listing,
    product,
    category,
    seller,
    shop,
    brand,
    attributeSet,
    variant,
  } = input;

  if (!listing) reasons.add("listing-missing");
  if (!product) reasons.add("product-missing");
  if (!category) reasons.add("category-missing");
  if (!seller) reasons.add("seller-missing");
  if (!shop) reasons.add("shop-missing");

  if (!listing || !product || !category || !seller || !shop) {
    return { eligible: false, reasons: [...reasons] };
  }

  if (listing.status !== "active") reasons.add("listing-not-active");
  if (product.status !== "approved") reasons.add("product-not-approved");
  if (category.isActive !== true) reasons.add("category-inactive");
  if ((seller.syntheticWorkspace !== undefined && seller.syntheticWorkspace !== false) ||
      (shop.syntheticWorkspace !== undefined && shop.syntheticWorkspace !== false)) {
    reasons.add("synthetic-workspace-excluded");
  }
  if (seller.status !== "approved") reasons.add("seller-not-approved");
  if (shop.status !== "active") reasons.add("shop-not-active");

  if (!sameId(listing.productId, product._id)) reasons.add("listing-product-mismatch");
  if (!sameId(listing.sellerId, seller._id)) reasons.add("listing-seller-mismatch");
  if (!sameId(listing.shopId, shop._id)) reasons.add("listing-shop-mismatch");
  if (!sameId(shop.sellerId, seller._id)) reasons.add("shop-seller-mismatch");
  if (!sameId(product.categoryId, category._id)) reasons.add("product-category-mismatch");

  const productHasBrand = product.brandId != null;
  if (productHasBrand) {
    if (!brand) {
      reasons.add("brand-missing");
    } else {
      if (!sameId(product.brandId, brand._id)) reasons.add("brand-mismatch");
      if (brand.status !== "approved") reasons.add("brand-not-approved");
      const brandCategories = brand.categoryIds ?? [];
      if (
        brandCategories.length > 0 &&
        !brandCategories.some((categoryId) => sameId(categoryId, product.categoryId))
      ) {
        reasons.add("brand-category-mismatch");
      }
    }
  } else if (brand) {
    reasons.add("brand-unexpected");
  }

  const productHasAttributeSet = product.attributeSetId != null;
  const productHasAttributes = (product.attributes?.length ?? 0) > 0;
  if (productHasAttributeSet) {
    if (!attributeSet) {
      reasons.add("attribute-set-missing");
    } else {
      if (!sameId(product.attributeSetId, attributeSet._id)) reasons.add("attribute-set-mismatch");
      if (attributeSet.status !== "approved") reasons.add("attribute-set-not-approved");
      if (!sameId(attributeSet.categoryId, product.categoryId)) {
        reasons.add("attribute-set-category-mismatch");
      }
      if (product.attributeSetVersion !== attributeSet.version) {
        reasons.add("attribute-set-version-mismatch");
      }
    }
    if (product.attributeSetVersion == null) reasons.add("attribute-set-version-mismatch");
  } else {
    if (productHasAttributes || product.attributeSetVersion != null) {
      reasons.add("product-attributes-without-set");
    }
    if (attributeSet) reasons.add("attribute-set-unexpected");
  }

  const listingHasVariant = listing.variantId != null;
  if (listingHasVariant) {
    if (!variant) {
      reasons.add("variant-missing");
    } else {
      if (!sameId(listing.variantId, variant._id)) reasons.add("variant-mismatch");
      if (variant.status !== "approved") reasons.add("variant-not-approved");
      if (!sameId(variant.productId, product._id)) reasons.add("variant-product-mismatch");
    }
  } else if (variant) {
    reasons.add("variant-unexpected");
  }

  return { eligible: reasons.size === 0, reasons: [...reasons] };
}
