import "server-only";

import { z } from "zod";
import {
  demoBrands,
  demoShops,
  publishedDemoListings,
} from "@/lib/sample-products";
import { getCategoryPageData } from "./category-page-data";

const querySchema = z.string().trim().min(1).max(100);

export type SearchSuggestionType = "category" | "product" | "shop" | "brand";

export type SearchSuggestion = {
  id: string;
  type: SearchSuggestionType;
  label: string;
  detail: string;
  href: string;
  isSynthetic: boolean;
};

export interface SearchSuggestionService {
  suggest(rawQuery: unknown): Promise<SearchSuggestion[]>;
}

type SuggestionCandidate = {
  suggestion: SearchSuggestion;
  searchable: string;
};

function matchScore(query: string, candidate: SuggestionCandidate): number | null {
  const label = candidate.suggestion.label.toLowerCase();
  if (label === query) return 0;
  if (label.startsWith(query)) return 1;

  const labelIndex = label.indexOf(query);
  if (labelIndex >= 0) return 2 + labelIndex / 100;

  const searchableIndex = candidate.searchable.indexOf(query);
  return searchableIndex >= 0 ? 10 + searchableIndex / 100 : null;
}

function rankCandidates(
  query: string,
  candidates: SuggestionCandidate[],
  limit = 5,
): SearchSuggestion[] {
  return candidates
    .map((candidate) => ({ candidate, score: matchScore(query, candidate) }))
    .filter((match): match is { candidate: SuggestionCandidate; score: number } => match.score !== null)
    .sort((left, right) =>
      left.score - right.score ||
      left.candidate.suggestion.label.localeCompare(right.candidate.suggestion.label),
    )
    .slice(0, limit)
    .map(({ candidate }) => candidate.suggestion);
}

/** Mock suggestions use deterministic fixtures and guarded category data only. */
export const mockSearchSuggestionService: SearchSuggestionService = {
  async suggest(rawQuery) {
    const parsedQuery = querySchema.safeParse(rawQuery);
    if (!parsedQuery.success) throw parsedQuery.error;

    const query = parsedQuery.data.toLowerCase();
    const categoryData = await getCategoryPageData();

    const categories: SuggestionCandidate[] = categoryData.categories.map((category) => ({
      suggestion: {
        id: "category-" + category.slug,
        type: "category",
        label: category.name,
        detail: categoryData.source === "synthetic" ? "Demo category" : "Local category",
        href: "/categories?category=" + encodeURIComponent(category.slug),
        isSynthetic: categoryData.source === "synthetic",
      },
      searchable: (category.name + " " + category.slug).toLowerCase(),
    }));

    const products: SuggestionCandidate[] = publishedDemoListings.map((listing) => ({
      suggestion: {
        id: "product-" + listing.slug,
        type: "product",
        label: listing.name,
        detail: listing.category + " · " + listing.brand,
        href: "/products/" + listing.slug,
        isSynthetic: true,
      },
      searchable: (
        listing.name + " " + listing.sku + " " + listing.category + " " +
        listing.brand + " " + listing.shop
      ).toLowerCase(),
    }));

    const shops: SuggestionCandidate[] = demoShops.map((shop) => ({
      suggestion: {
        id: "shop-" + shop.slug,
        type: "shop",
        label: shop.name,
        detail: shop.sellerName + " · " + shop.demoLocation,
        href: "/shops/" + shop.slug,
        isSynthetic: true,
      },
      searchable: (
        shop.name + " " + shop.sellerName + " " + shop.slug + " " +
        shop.demoLocation + " " + shop.demoAddress + " " + shop.demoDescription
      ).toLowerCase(),
    }));

    const brands: SuggestionCandidate[] = demoBrands.map((brand) => ({
      suggestion: {
        id: "brand-" + brand.slug,
        type: "brand",
        label: brand.name,
        detail: "Demo brand",
        href: "/products?brand=" + encodeURIComponent(brand.slug),
        isSynthetic: true,
      },
      searchable: (brand.name + " " + brand.slug).toLowerCase(),
    }));

    return [
      ...rankCandidates(query, categories),
      ...rankCandidates(query, products),
      ...rankCandidates(query, shops),
      ...rankCandidates(query, brands),
    ];
  },
};

export const searchSuggestionService: SearchSuggestionService = mockSearchSuggestionService;
