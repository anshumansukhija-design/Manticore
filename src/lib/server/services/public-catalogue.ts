import "server-only";

import { Types, type PipelineStage } from "mongoose";
import { connectToDatabase } from "../db";
import { Brand } from "../models/brand";
import { Category } from "../models/category";
import { CategoryAttributeSet } from "../models/category-attributes";
import { Listing, Product, ProductVariant } from "../models/catalogue";
import { SellerProfile, Shop } from "../models/seller-shop";
import { evaluateListingEligibility } from "./listing-eligibility";
import { getPublicCategoryTree } from "./category-service";
import type { CategoryTreeNode } from "./category-tree";

export interface PublicListingDetail {
  listing: {
    id: string;
    priceMinor: number;
    currency: string;
    condition: string;
    createdAt: Date;
  };
  product: {
    id: string;
    name: string;
    slug: string;
    description: string;
    brandId: string | null;
    attributeSetVersion: number | null;
    attributes: Array<{
      key: string;
      type: string;
      textValue?: string;
      numberValue?: number;
      booleanValue?: boolean;
      enumValue?: string;
    }>;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  };
  seller: {
    id: string;
    displayName: string;
    slug: string;
  };
  shop: {
    id: string;
    name: string;
    slug: string;
    description: string;
  };
  brand: {
    id: string;
    name: string;
    slug: string;
    description: string;
  } | null;
  variant: {
    id: string;
    label: string;
    variantKey: string;
    attributes: Array<{ key: string; value: string }>;
  } | null;
}

export async function getPublicListingById(
  listingId: string,
): Promise<PublicListingDetail | null> {
  if (!Types.ObjectId.isValid(listingId)) return null;

  await connectToDatabase();

  const listing = await Listing.findOne({
    _id: new Types.ObjectId(listingId),
    status: "active",
  }).lean();

  if (!listing) return null;

  const [product, seller, shop, variant] = await Promise.all([
    Product.findById(listing.productId).lean(),
    SellerProfile.findById(listing.sellerId).lean(),
    Shop.findById(listing.shopId).lean(),
    listing.variantId ? ProductVariant.findById(listing.variantId).lean() : Promise.resolve(null),
  ]);

  const [category, brand, attributeSet] = await Promise.all([
    product ? Category.findById(product.categoryId).lean() : Promise.resolve(null),
    product?.brandId ? Brand.findById(product.brandId).lean() : Promise.resolve(null),
    product?.attributeSetId
      ? CategoryAttributeSet.findById(product.attributeSetId).lean()
      : Promise.resolve(null),
  ]);

  const eligibility = evaluateListingEligibility({
    listing,
    product,
    category,
    seller,
    shop,
    brand,
    attributeSet,
    variant,
  });

  if (!eligibility.eligible || !listing || !product || !category || !seller || !shop) {
    return null;
  }

  return {
    listing: {
      id: listing._id.toString(),
      priceMinor: listing.priceMinor,
      currency: listing.currency,
      condition: listing.condition,
      createdAt: listing.createdAt,
    },
    product: {
      id: product._id.toString(),
      name: product.name,
      slug: product.slug,
      description: product.description,
      brandId: product.brandId ? product.brandId.toString() : null,
      attributeSetVersion: product.attributeSetVersion ?? null,
      attributes: (product.attributes ?? []).map((attribute: {
        key: string;
        type: string;
        textValue?: string;
        numberValue?: number;
        booleanValue?: boolean;
        enumValue?: string;
      }) => ({
        key: attribute.key,
        type: attribute.type,
        ...(attribute.textValue !== undefined ? { textValue: attribute.textValue } : {}),
        ...(attribute.numberValue !== undefined ? { numberValue: attribute.numberValue } : {}),
        ...(attribute.booleanValue !== undefined ? { booleanValue: attribute.booleanValue } : {}),
        ...(attribute.enumValue !== undefined ? { enumValue: attribute.enumValue } : {}),
      })),
    },
    category: {
      id: category._id.toString(),
      name: category.name,
      slug: category.slug,
    },
    seller: {
      id: seller._id.toString(),
      displayName: seller.displayName,
      slug: seller.slug,
    },
    shop: {
      id: shop._id.toString(),
      name: shop.name,
      slug: shop.slug,
      description: shop.description,
    },
    brand: brand
      ? {
          id: brand._id.toString(),
          name: brand.name,
          slug: brand.slug,
          description: brand.description,
        }
      : null,
    variant: variant
      ? {
          id: variant._id.toString(),
          label: variant.label,
          variantKey: variant.variantKey,
          attributes: variant.attributes.map((attribute: { key: string; value: string }) => ({
            key: attribute.key,
            value: attribute.value,
          })),
        }
      : null,
  };
}


export interface PublicProductOffers {
  product: {
    id: string;
    name: string;
    slug: string;
    description: string;
  } | null;
  offers: PublicListingDetail[];
  hasMoreCandidates: boolean;
}

export async function getPublicOffersByProductSlug(
  productSlug: string,
  options: { limit?: number } = {},
): Promise<PublicProductOffers> {
  const slug = productSlug.trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 160) {
    return { product: null, offers: [], hasMoreCandidates: false };
  }

  const requestedLimit = options.limit ?? 12;
  const limit = Number.isInteger(requestedLimit)
    ? Math.min(24, Math.max(1, requestedLimit))
    : 12;

  await connectToDatabase();
  const product = await Product.findOne({ slug, status: "approved" }).lean();
  if (!product) return { product: null, offers: [], hasMoreCandidates: false };

  const candidateLimit = Math.min(100, Math.max(24, limit * 4));
  const candidates = await Listing.find({ productId: product._id, status: "active" })
    .sort({ priceMinor: 1, _id: 1 })
    .limit(candidateLimit + 1)
    .select("_id")
    .lean();
  const hasMoreCandidates = candidates.length > candidateLimit;
  const candidateIds = candidates.slice(0, candidateLimit);
  const loadedOffers: Array<PublicListingDetail | null> = [];
  const loadBatchSize = 12;
  for (let offset = 0; offset < candidateIds.length; offset += loadBatchSize) {
    const batch = candidateIds.slice(offset, offset + loadBatchSize);
    loadedOffers.push(
      ...(await Promise.all(
        batch.map((candidate) => getPublicListingById(candidate._id.toString())),
      )),
    );
  }
  const eligibleOffers = loadedOffers
    .filter((offer): offer is PublicListingDetail => offer !== null)
    .sort((left, right) =>
      left.listing.priceMinor - right.listing.priceMinor ||
      left.listing.id.localeCompare(right.listing.id),
    );

  return {
    product: {
      id: product._id.toString(),
      name: product.name,
      slug: product.slug,
      description: product.description,
    },
    offers: eligibleOffers.slice(0, limit),
    hasMoreCandidates: hasMoreCandidates || eligibleOffers.length > limit,
  };
}


export interface PublicListingPage {
  items: PublicListingDetail[];
  nextCursor: string | null;
  hasMoreCandidates: boolean;
}

type ParsedRupeePrice = { valid: boolean; minor: number | null };

function parseRupeePrice(raw: string | null | undefined): ParsedRupeePrice {
  if (raw === null || raw === undefined || raw.trim() === "") {
    return { valid: true, minor: null };
  }

  const value = raw.trim();
  if (!/^(?:0|[1-9]\d{0,8})(?:\.\d{1,2})?$/.test(value)) {
    return { valid: false, minor: null };
  }

  const [whole, fraction = ""] = value.split(".");
  const minor = Number(whole) * 100 + Number((fraction + "00").slice(0, 2));
  return Number.isSafeInteger(minor)
    ? { valid: true, minor }
    : { valid: false, minor: null };
}

type PublicListingSort = "id" | "newest" | "price-low" | "price-high";

type ParsedPublicListingCursor = {
  sort: PublicListingSort;
  id: Types.ObjectId;
  priceMinor?: number;
  createdAt?: Date;
};

function parsePublicListingCursor(
  raw: string,
  sort: PublicListingSort,
): ParsedPublicListingCursor | null {
  if (sort === "id") {
    return Types.ObjectId.isValid(raw)
      ? { sort, id: new Types.ObjectId(raw) }
      : null;
  }
  if (raw.length > 256 || !/^[A-Za-z0-9_-]+$/.test(raw)) return null;

  try {
    const payload = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as Record<string, unknown>;
    if (payload.v !== 1 || payload.sort !== sort ||
      typeof payload.id !== "string" || !Types.ObjectId.isValid(payload.id)) {
      return null;
    }
    if (sort === "newest") {
      if (typeof payload.createdAt !== "string") return null;
      const createdAt = new Date(payload.createdAt);
      if (!Number.isFinite(createdAt.getTime())) return null;
      return { sort, id: new Types.ObjectId(payload.id), createdAt };
    }
    if (
      (sort === "price-low" || sort === "price-high") &&
      typeof payload.priceMinor === "number" &&
      Number.isSafeInteger(payload.priceMinor) &&
      payload.priceMinor >= 0
    ) {
      return { sort, id: new Types.ObjectId(payload.id), priceMinor: payload.priceMinor };
    }
    return null;
  } catch {
    return null;
  }
}

function encodePublicListingCursor(
  value: { id: string; priceMinor: number; createdAt: Date },
  sort: PublicListingSort,
): string | null {
  if (sort === "id") return value.id;
  const payload = sort === "newest"
    ? { v: 1, sort, id: value.id, createdAt: value.createdAt.toISOString() }
    : { v: 1, sort, id: value.id, priceMinor: value.priceMinor };
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

function publicListingCursorCondition(
  cursor: ParsedPublicListingCursor,
  sort: PublicListingSort,
  prefix = "",
): Record<string, unknown> {
  const idField = prefix + "_id";
  if (sort === "newest" && cursor.createdAt) {
    const dateField = prefix + "createdAt";
    return {
      $or: [
        { [dateField]: { $lt: cursor.createdAt } },
        { [dateField]: cursor.createdAt, [idField]: { $lt: cursor.id } },
      ],
    };
  }
  if ((sort === "price-low" || sort === "price-high") && cursor.priceMinor !== undefined) {
    const priceField = prefix + "priceMinor";
    const comparison = sort === "price-low" ? "$gt" : "$lt";
    return {
      $or: [
        { [priceField]: { [comparison]: cursor.priceMinor } },
        { [priceField]: cursor.priceMinor, [idField]: { $gt: cursor.id } },
      ],
    };
  }
  return { [idField]: { $gt: cursor.id } };
}

function listingSortFor(sort: PublicListingSort): Record<string, 1 | -1> {
  if (sort === "newest") return { createdAt: -1, _id: -1 };
  if (sort === "price-low") return { priceMinor: 1, _id: 1 };
  if (sort === "price-high") return { priceMinor: -1, _id: 1 };
  return { _id: 1 };
}

function collectCategorySubtreeIds(root: CategoryTreeNode): Types.ObjectId[] {
  const ids: Types.ObjectId[] = [];
  const pending = [root];
  const visited = new Set<string>();

  while (pending.length > 0) {
    const node = pending.pop();
    if (!node || visited.has(node.id)) continue;
    visited.add(node.id);
    if (Types.ObjectId.isValid(node.id)) ids.push(new Types.ObjectId(node.id));
    for (let index = node.children.length - 1; index >= 0; index -= 1) {
      const child = node.children[index];
      if (child) pending.push(child);
    }
  }

  return ids;
}

function findCategoryInPublicTree(roots: CategoryTreeNode[], slug: string): CategoryTreeNode | null {
  const pending = [...roots].reverse();
  const visited = new Set<string>();
  while (pending.length > 0) {
    const node = pending.pop();
    if (!node || visited.has(node.id)) continue;
    visited.add(node.id);
    if (node.slug === slug) return node;
    for (let index = node.children.length - 1; index >= 0; index -= 1) {
      const child = node.children[index];
      if (child) pending.push(child);
    }
  }
  return null;
}

export interface PublicBrandIdentity {
  name: string;
  slug: string;
  description: string;
}

export async function getPublicBrandBySlug(rawSlug: string): Promise<PublicBrandIdentity | null> {
  const slug = rawSlug.trim().toLowerCase();
  if (slug.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;

  await connectToDatabase();
  const brand = await Brand.findOne({ slug, status: "approved" })
    .select("name slug description")
    .lean();
  if (!brand) return null;

  return {
    name: brand.name,
    slug: brand.slug,
    description: brand.description ?? "",
  };
}

export interface PublicBrandOption {
  name: string;
  slug: string;
}

export async function listPublicBrandOptions(options: { limit?: number } = {}): Promise<PublicBrandOption[]> {
  const requestedLimit = options.limit ?? 100;
  const limit = Number.isInteger(requestedLimit)
    ? Math.min(100, Math.max(1, requestedLimit))
    : 100;

  await connectToDatabase();
  const brands = await Brand.find({ status: "approved" })
    .sort({ name: 1, _id: 1 })
    .limit(limit)
    .select("name slug")
    .lean();

  return brands.map((brand) => ({ name: brand.name, slug: brand.slug }));
}

export interface PublicBrandDirectoryPage {
  items: Array<{
    name: string;
    slug: string;
    description: string;
  }>;
  nextCursor: string | null;
  hasMoreCandidates: boolean;
}

export async function listPublicBrands(options: {
  limit?: number;
  after?: string | null;
  query?: string;
  categorySlug?: string;
} = {}): Promise<PublicBrandDirectoryPage> {
  const requestedLimit = options.limit ?? 24;
  const limit = Number.isInteger(requestedLimit)
    ? Math.min(24, Math.max(1, requestedLimit))
    : 24;
  const after = options.after ?? null;
  const trimmedQuery = options.query?.trim() ?? "";
  const query = trimmedQuery.length > 0 ? trimmedQuery : null;
  const rawCategorySlug = options.categorySlug ?? null;
  const categorySlug = rawCategorySlug === null ? null : rawCategorySlug.trim().toLowerCase();
  const emptyPage = (): PublicBrandDirectoryPage => ({
    items: [],
    nextCursor: null,
    hasMoreCandidates: false,
  });

  if (after !== null && !Types.ObjectId.isValid(after)) return emptyPage();
  if (query !== null && query.length > 80) return emptyPage();
  if (categorySlug !== null &&
    (categorySlug.length > 180 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(categorySlug))) {
    return emptyPage();
  }

  await connectToDatabase();
  const filter: Record<string, unknown> = { status: "approved" };
  if (after !== null) filter._id = { $gt: new Types.ObjectId(after) };
  if (query !== null) {
    const escapedQuery = Array.from(query, (character) => {
      switch (character) {
        case ".":
        case "*":
        case "+":
        case "?":
        case "^":
        case "$":
        case "{":
        case "}":
        case "(":
        case ")":
        case "|":
        case "[":
        case "]":
        case "\\":
          return "\\" + character;
        default:
          return character;
      }
    }).join("");
    filter.name = { $regex: escapedQuery, $options: "i" };
  }

  if (categorySlug !== null) {
    const publicTree = await getPublicCategoryTree({ maxNodes: 1000 });
    const category = findCategoryInPublicTree(publicTree, categorySlug);
    if (!category) return emptyPage();
    const categoryIds = collectCategorySubtreeIds(category);
    if (categoryIds.length === 0) return emptyPage();
    filter.categoryIds = { $in: categoryIds };
  }

  const brands = await Brand.find(filter)
    .sort({ _id: 1 })
    .limit(limit + 1)
    .select("_id name slug description")
    .lean();

  const hasMoreCandidates = brands.length > limit;
  const page = brands.slice(0, limit);
  const nextCursor = hasMoreCandidates
    ? page.at(-1)?._id.toString() ?? null
    : null;

  return {
    items: page.map((brand) => ({
      name: brand.name,
      slug: brand.slug,
      description: brand.description ?? "",
    })),
    nextCursor,
    hasMoreCandidates,
  };
}

export async function listPublicListings(options: {
  limit?: number;
  after?: string | null;
  shopId?: string;
  categorySlug?: string;
  query?: string;
  minPrice?: string | null;
  maxPrice?: string | null;
  brandSlug?: string;
  shopSlug?: string;
  condition?: string;
  sort?: PublicListingSort;
} = {}): Promise<PublicListingPage> {
  const requestedLimit = options.limit ?? 24;
  const limit = Number.isInteger(requestedLimit)
    ? Math.min(24, Math.max(1, requestedLimit))
    : 24;
  const after = options.after ?? null;
  const rawSort = options.sort ?? "id";
  const allowedSorts: readonly string[] = ["id", "newest", "price-low", "price-high"];
  if (!allowedSorts.includes(rawSort)) {
    return { items: [], nextCursor: null, hasMoreCandidates: false };
  }
  const sort = rawSort as PublicListingSort;
  const parsedCursor = after === null ? null : parsePublicListingCursor(after, sort);
  const shopId = options.shopId ?? null;
  const rawShopSlug = options.shopSlug ?? null;
  const shopSlug = rawShopSlug === null ? null : rawShopSlug.trim().toLowerCase();
  const rawCondition = options.condition ?? null;
  const condition = rawCondition === null ? null : rawCondition.trim().toLowerCase();
  const rawCategorySlug = options.categorySlug ?? null;
  const categorySlug = rawCategorySlug === null ? null : rawCategorySlug.trim().toLowerCase();
  const rawBrandSlug = options.brandSlug ?? null;
  const brandSlug = rawBrandSlug === null ? null : rawBrandSlug.trim().toLowerCase();
  const trimmedQuery = options.query?.trim() ?? "";
  const query = trimmedQuery.length > 0 ? trimmedQuery : null;
  const minPrice = parseRupeePrice(options.minPrice);
  const maxPrice = parseRupeePrice(options.maxPrice);
  const emptyPage = (): PublicListingPage => ({ items: [], nextCursor: null, hasMoreCandidates: false });

  if (after !== null && !parsedCursor) return emptyPage();
  if (shopId !== null && !Types.ObjectId.isValid(shopId)) return emptyPage();
  if (shopSlug !== null &&
    (shopSlug.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(shopSlug))) {
    return emptyPage();
  }
  if (condition !== null && !["new", "refurbished", "used"].includes(condition)) {
    return emptyPage();
  }
  if (categorySlug !== null &&
    (categorySlug.length > 180 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(categorySlug))) {
    return emptyPage();
  }
  if (query !== null && query.length > 100) return emptyPage();
  if (brandSlug !== null &&
    (brandSlug.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(brandSlug))) {
    return emptyPage();
  }
  if (!minPrice.valid || !maxPrice.valid) return emptyPage();
  if (
    minPrice.minor !== null &&
    maxPrice.minor !== null &&
    minPrice.minor > maxPrice.minor
  ) {
    return emptyPage();
  }
  const priceMinorFilter: Record<string, number> = {};
  if (minPrice.minor !== null) priceMinorFilter.$gte = minPrice.minor;
  if (maxPrice.minor !== null) priceMinorFilter.$lte = maxPrice.minor;

  const searchText = query?.match(/[\p{L}\p{N}]+/gu)?.join(" ") ?? null;
  if (query !== null && !searchText) return emptyPage();

  await connectToDatabase();
  let categoryIds: Types.ObjectId[] | null = null;
  if (categorySlug !== null) {
    const publicTree = await getPublicCategoryTree({ maxNodes: 1000 });
    const category = findCategoryInPublicTree(publicTree, categorySlug);
    if (!category) return emptyPage();
    categoryIds = collectCategorySubtreeIds(category);
    if (categoryIds.length === 0) return emptyPage();
  }

  let brandId: Types.ObjectId | null = null;
  if (brandSlug !== null) {
    const brand = await Brand.findOne({ slug: brandSlug, status: "approved" }).select("_id").lean();
    if (!brand) return emptyPage();
    brandId = brand._id;
  }

  let effectiveShopId = shopId ? new Types.ObjectId(shopId) : null;
  if (shopSlug !== null) {
    const shop = await Shop.findOne({ slug: shopSlug, status: "active", syntheticWorkspace: { $ne: true } }).select("_id sellerId").lean();
    if (!shop) return emptyPage();
    const approvedSeller = await SellerProfile.findOne({
      _id: shop.sellerId,
      status: "approved",
      syntheticWorkspace: { $ne: true },
    }).select("_id").lean();
    if (!approvedSeller) return emptyPage();
    if (effectiveShopId && !effectiveShopId.equals(shop._id)) return emptyPage();
    effectiveShopId = shop._id;
  }

  const filter: Record<string, unknown> = { status: "active" };
  if (parsedCursor) {
    if (sort === "id") filter._id = { $gt: parsedCursor.id };
    else Object.assign(filter, publicListingCursorCondition(parsedCursor, sort));
  }
  if (effectiveShopId !== null) filter.shopId = effectiveShopId;
  if (condition !== null) filter.condition = condition;
  if (Object.keys(priceMinorFilter).length > 0) filter.priceMinor = priceMinorFilter;

  const scanLimit = 100;
  let candidates: Array<{ _id: Types.ObjectId; priceMinor?: number; createdAt?: Date }> = [];
  if (categoryIds !== null || searchText !== null || brandId !== null) {
    const productFilter: Record<string, unknown> = { status: "approved" };
    if (categoryIds !== null) productFilter.categoryId = { $in: categoryIds };
    if (brandId !== null) productFilter.brandId = brandId;
    if (searchText !== null) productFilter.$text = { $search: searchText };

    const listingFilter: Record<string, unknown> = { "matchedListings.status": "active" };
    if (parsedCursor) {
      if (sort === "id") listingFilter["matchedListings._id"] = { $gt: parsedCursor.id };
      else Object.assign(listingFilter, publicListingCursorCondition(parsedCursor, sort, "matchedListings."));
    }
    if (effectiveShopId !== null) listingFilter["matchedListings.shopId"] = effectiveShopId;
    if (condition !== null) listingFilter["matchedListings.condition"] = condition;
    if (Object.keys(priceMinorFilter).length > 0) listingFilter["matchedListings.priceMinor"] = priceMinorFilter;

    const pipeline: PipelineStage[] = [
      { $match: productFilter as PipelineStage.Match["$match"] },
      { $sort: { _id: 1 } },
      {
        $lookup: {
          from: Listing.collection.name,
          localField: "_id",
          foreignField: "productId",
          as: "matchedListings",
        },
      },
      { $unwind: "$matchedListings" },
      { $match: listingFilter as PipelineStage.Match["$match"] },
      { $sort: Object.fromEntries(Object.entries(listingSortFor(sort)).map(([field, direction]) => ["matchedListings." + field, direction])) as PipelineStage.Sort["$sort"] },
      { $limit: scanLimit + 1 },
      { $project: {
        _id: "$matchedListings._id",
        priceMinor: "$matchedListings.priceMinor",
        createdAt: "$matchedListings.createdAt",
      } },
    ];
    candidates = await Product.aggregate<{ _id: Types.ObjectId }>(pipeline).exec();
  } else {
    candidates = await Listing.find(filter)
      .sort(listingSortFor(sort))
      .limit(scanLimit + 1)
      .select("_id priceMinor createdAt")
      .lean();
  }

  const hasMoreCandidateRecords = candidates.length > scanLimit;
  const candidateIds = candidates.slice(0, scanLimit);
  const loadedListings: Array<PublicListingDetail | null> = [];
  const loadBatchSize = 12;
  for (let offset = 0; offset < candidateIds.length; offset += loadBatchSize) {
    const batch = candidateIds.slice(offset, offset + loadBatchSize);
    loadedListings.push(...(await Promise.all(
      batch.map((candidate) => getPublicListingById(candidate._id.toString())),
    )));
  }

  const eligibleListings = loadedListings.filter(
    (listing): listing is PublicListingDetail => listing !== null,
  );
  const hasMoreCandidates = hasMoreCandidateRecords || eligibleListings.length > limit;
  const items = eligibleListings.slice(0, limit);
  let nextCursor: string | null = null;
  if (eligibleListings.length > limit) {
    const lastItem = items.at(-1);
    nextCursor = lastItem
      ? encodePublicListingCursor({
          id: lastItem.listing.id,
          priceMinor: lastItem.listing.priceMinor,
          createdAt: lastItem.listing.createdAt,
        }, sort)
      : null;
  } else if (hasMoreCandidateRecords) {
    const lastCandidate = candidateIds.at(-1);
    nextCursor = lastCandidate && lastCandidate.priceMinor !== undefined && lastCandidate.createdAt
      ? encodePublicListingCursor({
          id: lastCandidate._id.toString(),
          priceMinor: lastCandidate.priceMinor,
          createdAt: lastCandidate.createdAt,
        }, sort)
      : lastCandidate?._id.toString() ?? null;
  }
  return { items, nextCursor, hasMoreCandidates };
}

export interface PublicShopProfile {
  shop: {
    id: string;
    name: string;
    slug: string;
    description: string;
  };
  seller: {
    displayName: string;
    slug: string;
  };
}

export async function getPublicShopBySlug(rawSlug: string): Promise<PublicShopProfile | null> {
  const slug = rawSlug.trim().toLowerCase();
  if (slug.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;

  await connectToDatabase();
  const shop = await Shop.findOne({ slug, status: "active", syntheticWorkspace: { $ne: true } }).lean();
  if (!shop) return null;

  const seller = await SellerProfile.findOne({
    _id: shop.sellerId,
    status: "approved",
      syntheticWorkspace: { $ne: true },
  }).lean();
  if (!seller) return null;

  return {
    shop: {
      id: shop._id.toString(),
      name: shop.name,
      slug: shop.slug,
      description: shop.description ?? "",
    },
    seller: {
      displayName: seller.displayName,
      slug: seller.slug,
    },
  };
}

export interface PublicShopDirectoryPage {
  items: PublicShopProfile[];
  nextCursor: string | null;
  hasMoreCandidates: boolean;
}

function escapeShopSearchQuery(query: string): string {
  return Array.from(query, (character) => {
    switch (character) {
      case ".":
      case "*":
      case "+":
      case "?":
      case "^":
      case "$":
      case "{":
      case "}":
      case "(":
      case ")":
      case "|":
      case "[":
      case "]":
      case "\\":
        return "\\" + character;
      default:
        return character;
    }
  }).join("");
}

type PublicShopSearchRecord = {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  seller: {
    displayName: string;
    slug: string;
  };
};

export async function listPublicShops(options: {
  limit?: number;
  after?: string | null;
  query?: string;
} = {}): Promise<PublicShopDirectoryPage> {
  const requestedLimit = options.limit ?? 24;
  const limit = Number.isInteger(requestedLimit)
    ? Math.min(100, Math.max(1, requestedLimit))
    : 100;
  const after = options.after ?? null;
  const query = options.query?.trim() ?? "";
  const emptyPage = (): PublicShopDirectoryPage => ({
    items: [],
    nextCursor: null,
    hasMoreCandidates: false,
  });

  if (after !== null && !Types.ObjectId.isValid(after)) return emptyPage();
  if (query.length > 80) return emptyPage();

  await connectToDatabase();
  const shopFilter: Record<string, unknown> = { status: "active", syntheticWorkspace: { $ne: true } };
  if (after !== null) shopFilter._id = { $gt: new Types.ObjectId(after) };

  const sellerMatch: Record<string, unknown> = { "seller.status": "approved", "seller.syntheticWorkspace": { $ne: true } };
  if (query) {
    const escapedQuery = escapeShopSearchQuery(query);
    const regex = { $regex: escapedQuery, $options: "i" };
    sellerMatch.$or = [
      { name: regex },
      { slug: regex },
      { description: regex },
      { "seller.displayName": regex },
      { "seller.slug": regex },
    ];
  }

  const candidates = await Shop.aggregate<PublicShopSearchRecord>([
    { $match: shopFilter },
    {
      $lookup: {
        from: SellerProfile.collection.name,
        localField: "sellerId",
        foreignField: "_id",
        as: "seller",
      },
    },
    { $unwind: "$seller" },
    { $match: sellerMatch },
    { $sort: { _id: 1 } },
    { $limit: limit + 1 },
    {
      $project: {
        _id: 1,
        name: 1,
        slug: 1,
        description: 1,
        "seller.displayName": 1,
        "seller.slug": 1,
      },
    },
  ]).option({ maxTimeMS: 3000 }).exec();

  const hasMoreCandidates = candidates.length > limit;
  const pageCandidates = candidates.slice(0, limit);
  const items: PublicShopProfile[] = pageCandidates.map((shop) => ({
    shop: {
      id: shop._id.toString(),
      name: shop.name,
      slug: shop.slug,
      description: shop.description ?? "",
    },
    seller: {
      displayName: shop.seller.displayName,
      slug: shop.seller.slug,
    },
  }));
  const nextCursor = hasMoreCandidates ? items.at(-1)?.shop.id ?? null : null;

  return { items, nextCursor, hasMoreCandidates };
}

export interface PublicShopOption {
  name: string;
  slug: string;
  sellerDisplayName: string;
}

export async function listPublicShopOptions(options: { limit?: number } = {}): Promise<PublicShopOption[]> {
  const requestedLimit = options.limit ?? 100;
  const limit = Number.isInteger(requestedLimit)
    ? Math.min(100, Math.max(1, requestedLimit))
    : 100;
  const page = await listPublicShops({ limit });
  return page.items.map(({ shop, seller }) => ({
    name: shop.name,
    slug: shop.slug,
    sellerDisplayName: seller.displayName,
  }));
}
