import {
  publishedDemoListings,
  type DemoListing,
} from "@/lib/sample-products";

const DEFAULT_LIMIT = 4;
const MAX_LIMIT = 12;

/**
 * Returns deterministic, category-scoped demo listings for catalogue navigation.
 * This is not a personalized or AI recommendation service.
 */
export function getRelatedDemoListings(
  current: DemoListing,
  requestedLimit = DEFAULT_LIMIT,
): DemoListing[] {
  if (current.status !== "published") return [];

  const limit = Number.isInteger(requestedLimit)
    ? Math.max(1, Math.min(MAX_LIMIT, requestedLimit))
    : DEFAULT_LIMIT;

  return publishedDemoListings
    .filter((listing) =>
      listing.categorySlug === current.categorySlug &&
      listing.slug !== current.slug,
    )
    .sort((left, right) => {
      const leftSameBrand = left.brandSlug === current.brandSlug ? 0 : 1;
      const rightSameBrand = right.brandSlug === current.brandSlug ? 0 : 1;
      return leftSameBrand - rightSameBrand ||
        left.name.localeCompare(right.name) ||
        left.slug.localeCompare(right.slug);
    })
    .slice(0, limit);
}
