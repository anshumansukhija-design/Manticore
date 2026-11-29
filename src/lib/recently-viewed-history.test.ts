import assert from "node:assert/strict";
import test from "node:test";
import {
  parseRecentlyViewed,
  recordRecentlyViewed,
  RECENTLY_VIEWED_MAX_ITEMS,
  RECENTLY_VIEWED_RETENTION_MS,
  type RecentlyViewedDemoProduct,
  type StoredRecentlyViewedProduct,
} from "./recently-viewed-history";

const now = 1_800_000_000_000;

function product(index: number): RecentlyViewedDemoProduct {
  return {
    id: `demo-${index}`,
    slug: `demo-product-${index}`,
    name: `Demo product ${index}`,
    shop: "Demo shop",
    price: 100 + index,
    art: "ceramic",
    symbol: "◇",
  };
}

function stored(index: number, viewedAt: number): StoredRecentlyViewedProduct {
  return { ...product(index), viewedAt };
}

test("returns an empty history for missing, corrupt or oversized storage", () => {
  assert.deepEqual(parseRecentlyViewed(null, now), []);
  assert.deepEqual(parseRecentlyViewed("{not-json", now), []);
  assert.deepEqual(parseRecentlyViewed("x".repeat(32_001), now), []);
  assert.deepEqual(parseRecentlyViewed(JSON.stringify({ item: product(1) }), now), []);
});

test("filters invalid, expired and future entries", () => {
  const invalid = { ...stored(3, now), slug: "../outside" };
  const raw = JSON.stringify([
    stored(1, now - RECENTLY_VIEWED_RETENTION_MS - 1),
    stored(2, now + 1),
    invalid,
    stored(4, now - 100),
  ]);

  assert.deepEqual(parseRecentlyViewed(raw, now).map((item) => item.slug), ["demo-product-4"]);
});

test("deduplicates by slug using the newest view and sorts newest first", () => {
  const raw = JSON.stringify([
    stored(1, now - 500),
    stored(2, now - 100),
    stored(1, now - 50),
  ]);

  const result = parseRecentlyViewed(raw, now);
  assert.deepEqual(result.map((item) => item.slug), ["demo-product-1", "demo-product-2"]);
  assert.equal(result[0].viewedAt, now - 50);
});

test("limits parsed history to eight items", () => {
  const raw = JSON.stringify(Array.from({ length: 12 }, (_, index) => stored(index, now - index)));
  assert.equal(parseRecentlyViewed(raw, now).length, RECENTLY_VIEWED_MAX_ITEMS);
});

test("recording a product moves it to the front and caps history", () => {
  const previous = Array.from({ length: 8 }, (_, index) => stored(index, now - index));
  const result = recordRecentlyViewed(product(4), previous, now);

  assert.equal(result.length, RECENTLY_VIEWED_MAX_ITEMS);
  assert.equal(result[0].slug, "demo-product-4");
  assert.equal(result[0].viewedAt, now);
  assert.equal(result.filter((item) => item.slug === "demo-product-4").length, 1);
  assert.equal(result.some((item) => item.slug === "demo-product-0"), false);
});
