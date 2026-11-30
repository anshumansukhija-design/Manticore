import assert from "node:assert/strict";
import test from "node:test";
import {
  DEMO_WISHLIST_MAX_ITEMS,
  parseDemoWishlist,
  toggleDemoWishlistItem,
  type DemoWishlistItem,
} from "./demo-wishlist";

function item(index: number): DemoWishlistItem {
  return {
    slug: `demo-product-${index}`,
    name: `Demo product ${index}`,
    shop: "Demo shop",
    art: "ceramic",
    symbol: "◇",
    source: "demo",
  };
}

test("returns empty list for missing, corrupt, oversized or non-array storage", () => {
  assert.deepEqual(parseDemoWishlist(null), []);
  assert.deepEqual(parseDemoWishlist("{broken"), []);
  assert.deepEqual(parseDemoWishlist("x".repeat(64_001)), []);
  assert.deepEqual(parseDemoWishlist(JSON.stringify({ item: item(1) })), []);
});

test("validates item fields and rejects unsafe slugs or unknown art", () => {
  const invalidSlug = { ...item(1), slug: "../product" };
  const invalidArt = { ...item(2), art: "unknown" };
  const missingName = { ...item(3), name: " " };
  assert.deepEqual(parseDemoWishlist(JSON.stringify([invalidSlug, invalidArt, missingName, item(4)])), [item(4)]);
});

test("deduplicates by slug and preserves first valid saved snapshot", () => {
  const first = item(1);
  const duplicate = { ...first, name: "Different duplicate" };
  assert.deepEqual(parseDemoWishlist(JSON.stringify([first, duplicate, item(2)])).map((saved) => saved.name), [
    "Demo product 1",
    "Demo product 2",
  ]);
});

test("preserves public source and defaults legacy records to demo", () => {
  const publicSnapshot = { ...item(7), source: "public" as const };
  assert.equal(toggleDemoWishlistItem(publicSnapshot, [])[0]?.source, "public");
  assert.deepEqual(parseDemoWishlist(JSON.stringify([publicSnapshot])), [publicSnapshot]);

  const legacySnapshot = { ...item(8) } as Partial<DemoWishlistItem>;
  delete legacySnapshot.source;
  assert.equal(parseDemoWishlist(JSON.stringify([legacySnapshot]))[0]?.source, "demo");

  const unknownSource = { ...item(9), source: "remote" };
  assert.deepEqual(parseDemoWishlist(JSON.stringify([unknownSource])), []);
});

test("bounds parsed list to fifty valid items", () => {
  const saved = parseDemoWishlist(JSON.stringify(Array.from({ length: 65 }, (_, index) => item(index))));
  assert.equal(saved.length, DEMO_WISHLIST_MAX_ITEMS);
});

test("toggle adds to front and removes an existing item by slug", () => {
  const initial = [item(1), item(2)];
  const added = toggleDemoWishlistItem(item(3), initial);
  assert.deepEqual(added.map((saved) => saved.slug), ["demo-product-3", "demo-product-1", "demo-product-2"]);
  const removed = toggleDemoWishlistItem(item(1), added);
  assert.deepEqual(removed.map((saved) => saved.slug), ["demo-product-3", "demo-product-2"]);
});

test("toggle caps saved items and ignores malformed additions", () => {
  const full = Array.from({ length: 50 }, (_, index) => item(index));
  const added = toggleDemoWishlistItem(item(60), full);
  assert.equal(added.length, DEMO_WISHLIST_MAX_ITEMS);
  assert.equal(added[0].slug, "demo-product-60");
  assert.equal(added.some((saved) => saved.slug === "demo-product-49"), false);
  assert.deepEqual(toggleDemoWishlistItem({ ...item(1), slug: "../bad" }, full), full);
});
