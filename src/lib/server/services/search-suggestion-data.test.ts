import assert from "node:assert/strict";
import test from "node:test";
import { demoBrands, demoCategories, demoShops, publishedDemoListings } from "@/lib/sample-products";
import { searchSuggestionService } from "./search-suggestion-data";

test("returns deterministic, typed suggestions for categories, products, shops and brands", async () => {
  const category = demoCategories.find((item) => item.name === "Electronics");
  const product = publishedDemoListings.find((item) => item.sku === "MNT-DEMO-0001");
  const shop = demoShops[0];
  const brand = demoBrands[0];
  assert.ok(category && product && shop && brand);

  const [categorySuggestions, productSuggestions, shopSuggestions, brandSuggestions] = await Promise.all([
    searchSuggestionService.suggest("Electronics"),
    searchSuggestionService.suggest(product.sku),
    searchSuggestionService.suggest(shop.name),
    searchSuggestionService.suggest(brand.name),
  ]);

  assert.ok(categorySuggestions.some((item) => item.type === "category" && item.label === category.name));
  assert.ok(productSuggestions.some((item) => item.type === "product" && item.href === "/products/" + product.slug));
  assert.ok(shopSuggestions.some((item) => item.type === "shop" && item.href === "/shops/" + shop.slug));
  assert.ok(brandSuggestions.some((item) => item.type === "brand" && item.href.includes(brand.slug)));

  const repeated = await searchSuggestionService.suggest(shop.name);
  assert.deepEqual(repeated, shopSuggestions);
});

test("shop suggestions match public demo address and location fields without exposing the full address", async () => {
  const shop = demoShops[0];
  assert.ok(shop);

  const suggestions = await searchSuggestionService.suggest("Test Trade Lane");
  const match = suggestions.find((item) => item.type === "shop" && item.id === "shop-" + shop.slug);
  assert.ok(match);
  assert.equal(match.isSynthetic, true);
  assert.equal(match.detail.includes("Demo address:"), false);
  assert.equal(match.href, "/shops/" + shop.slug);
});

test("only published demo listings are returned as product suggestions", async () => {
  const suggestions = await searchSuggestionService.suggest("MNT-DEMO");
  const publishedSlugs = new Set(publishedDemoListings.map((listing) => listing.slug));
  const products = suggestions.filter((item) => item.type === "product");

  assert.ok(products.length > 0);
  assert.ok(products.every((item) => publishedSlugs.has(item.href.replace("/products/", ""))));
  assert.ok(products.every((item) => item.isSynthetic));
});

test("rejects empty, whitespace and overlong search queries", async () => {
  await assert.rejects(searchSuggestionService.suggest(""), /too small|too short/i);
  await assert.rejects(searchSuggestionService.suggest("   "), /too small|too short/i);
  await assert.rejects(searchSuggestionService.suggest("x".repeat(101)), /too big|too long/i);
});
