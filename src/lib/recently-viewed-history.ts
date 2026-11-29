export type DemoProductArt = "ceramic" | "textile" | "desk" | "care";

export type RecentlyViewedDemoProduct = {
  id: string;
  slug: string;
  name: string;
  shop: string;
  price: number;
  art: DemoProductArt;
  symbol: string;
};

export type StoredRecentlyViewedProduct = RecentlyViewedDemoProduct & {
  viewedAt: number;
};

export const RECENTLY_VIEWED_STORAGE_KEY = "manticore:recently-viewed-demo:v1";
export const RECENTLY_VIEWED_CHANGE_EVENT = "manticore:recently-viewed-demo:change";
export const RECENTLY_VIEWED_MAX_ITEMS = 8;
export const RECENTLY_VIEWED_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_STORAGE_CHARS = 32_000;
const MAX_PARSED_ITEMS = 64;
const VALID_ART: DemoProductArt[] = ["ceramic", "textile", "desk", "care"];

export function isRecentlyViewedProduct(value: unknown): value is StoredRecentlyViewedProduct {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<StoredRecentlyViewedProduct>;
  return typeof item.id === "string" &&
    item.id.length > 0 &&
    item.id.length <= 160 &&
    typeof item.slug === "string" &&
    item.slug.length <= 180 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug) &&
    typeof item.name === "string" &&
    item.name.length > 0 &&
    item.name.length <= 160 &&
    typeof item.shop === "string" &&
    item.shop.length > 0 &&
    item.shop.length <= 160 &&
    typeof item.price === "number" &&
    Number.isFinite(item.price) &&
    item.price >= 0 &&
    typeof item.art === "string" &&
    VALID_ART.includes(item.art as DemoProductArt) &&
    typeof item.symbol === "string" &&
    item.symbol.length > 0 &&
    item.symbol.length <= 8 &&
    typeof item.viewedAt === "number" &&
    Number.isFinite(item.viewedAt);
}

export function parseRecentlyViewed(raw: string | null, now: number): StoredRecentlyViewedProduct[] {
  if (!raw || raw.length > MAX_STORAGE_CHARS || !Number.isFinite(now)) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const valid = parsed.slice(0, MAX_PARSED_ITEMS)
      .filter(isRecentlyViewedProduct)
      .filter((item) => {
        const age = now - item.viewedAt;
        return age >= 0 && age <= RECENTLY_VIEWED_RETENTION_MS;
      })
      .sort((a, b) => b.viewedAt - a.viewedAt);

    const unique = new Map<string, StoredRecentlyViewedProduct>();
    for (const item of valid) {
      if (!unique.has(item.slug)) unique.set(item.slug, item);
    }
    return [...unique.values()].slice(0, RECENTLY_VIEWED_MAX_ITEMS);
  } catch {
    return [];
  }
}

export function recordRecentlyViewed(
  product: RecentlyViewedDemoProduct,
  previous: StoredRecentlyViewedProduct[],
  now: number,
): StoredRecentlyViewedProduct[] {
  const current: StoredRecentlyViewedProduct = { ...product, viewedAt: now };
  const remaining = previous.filter((item) => item.slug !== product.slug);
  return [current, ...remaining].slice(0, RECENTLY_VIEWED_MAX_ITEMS);
}
