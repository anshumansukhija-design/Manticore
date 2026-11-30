import "server-only";

import { z } from "zod";
import type { SearchSuggestion } from "./search-suggestion-data";
import { getPublicCategoryTree } from "./category-service";
import type { CategoryTreeNode } from "./category-tree";
import { listPublicBrands, listPublicListings, listPublicShops } from "./public-catalogue";

const querySchema = z.string().trim().min(1).max(100);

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

function flattenPublicCategories(roots: CategoryTreeNode[]): CategoryTreeNode[] {
  const categories: CategoryTreeNode[] = [];
  const pending = [...roots].reverse();
  const visited = new Set<string>();
  while (pending.length > 0) {
    const category = pending.pop();
    if (!category || visited.has(category.id)) continue;
    visited.add(category.id);
    categories.push(category);
    for (let index = category.children.length - 1; index >= 0; index -= 1) {
      const child = category.children[index];
      if (child) pending.push(child);
    }
  }
  return categories;
}

export const publicSearchSuggestionService = {
  async suggest(rawQuery: unknown): Promise<SearchSuggestion[]> {
    const parsedQuery = querySchema.safeParse(rawQuery);
    if (!parsedQuery.success) throw parsedQuery.error;

    const query = parsedQuery.data.toLowerCase();
    const [categoryTree, productPage, shopPage, brandPage] = await Promise.all([
      getPublicCategoryTree({ maxNodes: 1000 }),
      listPublicListings({ limit: 24, query: parsedQuery.data }),
      listPublicShops({ limit: 24 }),
      listPublicBrands({ limit: 24, query: parsedQuery.data }),
    ]);

    const categories: SuggestionCandidate[] = flattenPublicCategories(categoryTree).map((category) => ({
      suggestion: {
        id: "category-" + category.slug,
        type: "category",
        label: category.name,
        detail: "Public category",
        href: "/products?category=" + encodeURIComponent(category.slug),
        isSynthetic: false,
      },
      searchable: (category.name + " " + category.slug).toLowerCase(),
    }));

    const seenProducts = new Set<string>();
    const products: SuggestionCandidate[] = [];
    for (const listing of productPage.items) {
      const product = listing.product;
      if (seenProducts.has(product.slug)) continue;
      seenProducts.add(product.slug);
      const brandName = listing.brand?.name ?? "";
      products.push({
        suggestion: {
          id: "product-" + product.slug,
          type: "product",
          label: product.name,
          detail: listing.category.name + (brandName ? " · " + brandName : ""),
          href: "/products/" + encodeURIComponent(product.slug),
          isSynthetic: false,
        },
        searchable: (
          product.name + " " + product.slug + " " + product.description + " " +
          listing.category.name + " " + brandName
        ).toLowerCase(),
      });
    }

    const shops: SuggestionCandidate[] = shopPage.items.map(({ shop, seller }) => ({
      suggestion: {
        id: "shop-" + shop.slug,
        type: "shop",
        label: shop.name,
        detail: seller.displayName,
        href: "/shops/" + encodeURIComponent(shop.slug),
        isSynthetic: false,
      },
      searchable: (shop.name + " " + shop.slug + " " + shop.description + " " + seller.displayName).toLowerCase(),
    }));

    const brands: SuggestionCandidate[] = brandPage.items.map((brand) => ({
      suggestion: {
        id: "brand-" + brand.slug,
        type: "brand",
        label: brand.name,
        detail: "Public brand",
        href: "/products?brand=" + encodeURIComponent(brand.slug),
        isSynthetic: false,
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
