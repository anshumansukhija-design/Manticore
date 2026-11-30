export type DemoWishlistArt = "ceramic" | "textile" | "desk" | "care";
export type WishlistItemSource = "demo" | "public";

export type DemoWishlistItem = {
  slug: string;
  name: string;
  shop: string;
  art: DemoWishlistArt;
  symbol: string;
  source?: WishlistItemSource;
};

export const DEMO_WISHLIST_STORAGE_KEY = "manticore:demo-wishlist:v1";
export const DEMO_WISHLIST_CHANGE_EVENT = "manticore:demo-wishlist:change";
export const DEMO_WISHLIST_MAX_ITEMS = 50;
const MAX_STORAGE_CHARS = 64_000;
const MAX_PARSED_ITEMS = 200;
const VALID_ART: DemoWishlistArt[] = ["ceramic", "textile", "desk", "care"];

export function isDemoWishlistItem(value: unknown): value is DemoWishlistItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<DemoWishlistItem>;
  return typeof item.slug === "string" &&
    item.slug.length <= 180 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug) &&
    typeof item.name === "string" &&
    item.name.trim().length > 0 &&
    item.name.length <= 160 &&
    typeof item.shop === "string" &&
    item.shop.trim().length > 0 &&
    item.shop.length <= 160 &&
    typeof item.art === "string" &&
    VALID_ART.includes(item.art as DemoWishlistArt) &&
    typeof item.symbol === "string" &&
    item.symbol.length > 0 &&
    item.symbol.length <= 8 &&
    (item.source === undefined || item.source === "demo" || item.source === "public");
}

export function parseDemoWishlist(raw: string | null): DemoWishlistItem[] {
  if (!raw || raw.length > MAX_STORAGE_CHARS) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const unique = new Map<string, DemoWishlistItem>();
    for (const candidate of parsed.slice(0, MAX_PARSED_ITEMS)) {
      if (!isDemoWishlistItem(candidate) || unique.has(candidate.slug)) continue;
      unique.set(candidate.slug, {
        slug: candidate.slug,
        name: candidate.name.trim(),
        shop: candidate.shop.trim(),
        art: candidate.art,
        symbol: candidate.symbol,
        source: candidate.source === "public" ? "public" : "demo",
      });
      if (unique.size === DEMO_WISHLIST_MAX_ITEMS) break;
    }
    return [...unique.values()];
  } catch {
    return [];
  }
}

export function toggleDemoWishlistItem(
  item: DemoWishlistItem,
  previous: readonly DemoWishlistItem[],
): DemoWishlistItem[] {
  if (!isDemoWishlistItem(item)) return previous.slice(0, DEMO_WISHLIST_MAX_ITEMS);
  const existing = previous.filter(isDemoWishlistItem);
  if (existing.some((saved) => saved.slug === item.slug)) {
    return existing.filter((saved) => saved.slug !== item.slug).slice(0, DEMO_WISHLIST_MAX_ITEMS);
  }
  const normalized: DemoWishlistItem = {
    slug: item.slug,
    name: item.name.trim(),
    shop: item.shop.trim(),
    art: item.art,
    symbol: item.symbol,
    source: item.source === "public" ? "public" : "demo",
  };
  return [normalized, ...existing.filter((saved) => saved.slug !== item.slug)]
    .slice(0, DEMO_WISHLIST_MAX_ITEMS);
}

export function clearDemoWishlist(): DemoWishlistItem[] {
  return [];
}
