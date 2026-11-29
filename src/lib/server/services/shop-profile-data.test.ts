import assert from "node:assert/strict";
import test from "node:test";
import { demoShops, publishedDemoListings } from "@/lib/sample-products";
import { shopProfileService } from "./shop-profile-data";

test("returns a deterministic synthetic profile for a known shop", () => {
  const shop = demoShops[0];
  assert.ok(shop);

  const profile = shopProfileService.getPublicProfile(shop.slug);
  assert.ok(profile);
  assert.equal(profile.shop.slug, shop.slug);
  assert.equal(profile.isSynthetic, true);
  assert.match(profile.shop.demoAddress, /^Demo address:/);
  assert.deepEqual(
    profile.listings.map((listing) => listing.id),
    publishedDemoListings.filter((listing) => listing.shopSlug === shop.slug).map((listing) => listing.id),
  );
  assert.ok(profile.listings.every((listing) => listing.status === "published"));
  assert.equal(new Set(profile.brands.map((brand) => brand.slug)).size, profile.brands.length);
  assert.ok(profile.brands.every((brand) => brand.slug.length > 0 && brand.name.length > 0));
});

test("returns null for invalid or unknown shop slugs", () => {
  assert.equal(shopProfileService.getPublicProfile("../shops"), null);
  assert.equal(shopProfileService.getPublicProfile("not-a-shop"), null);
  assert.equal(shopProfileService.getPublicProfile("test-shop-99"), null);
});

test("profile categories and brands are derived from that shop's published listings", () => {
  const shop = demoShops[0];
  assert.ok(shop);

  const profile = shopProfileService.getPublicProfile(shop.slug);
  assert.ok(profile);

  const expectedCategories = new Set(profile.listings.map((listing) => listing.category));
  const expectedBrands = new Set(profile.listings.map((listing) => listing.brand));
  assert.equal(profile.categoryFocus.length, Math.min(3, expectedCategories.size));
  assert.ok(profile.categoryFocus.every((category) => expectedCategories.has(category)));
  assert.deepEqual(profile.brands.map((brand) => brand.name), Array.from(expectedBrands).sort());
});
