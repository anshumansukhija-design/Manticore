import assert from "node:assert/strict";
import test from "node:test";
import { demoBrands, demoCategories, filterDemoListings, publishedDemoListings } from "./sample-products";

test("each category exposes a scoped set of brands derived from published listings", () => {
  const globalBrandSlugs = new Set(demoBrands.map((brand) => brand.slug));

  for (const category of demoCategories) {
    const listings = publishedDemoListings.filter((listing) => listing.categorySlug === category.slug);
    const brandSlugs = new Set(listings.map((listing) => listing.brandSlug));

    assert.equal(listings.length, 20, category.slug + " should have 20 published demo listings");
    assert.equal(brandSlugs.size, 5, category.slug + " should have five category-associated demo brands");
    assert.ok([...brandSlugs].every((slug) => globalBrandSlugs.has(slug)), category.slug + " must use known demo brands");
    assert.ok(brandSlugs.size < globalBrandSlugs.size, category.slug + " must not show every global brand");
  }
});

test("brand-category relationships are backed by listings, not an invented directory mapping", () => {
  for (const listing of publishedDemoListings) {
    assert.ok(demoCategories.some((category) => category.slug === listing.categorySlug));
    assert.ok(demoBrands.some((brand) => brand.slug === listing.brandSlug));
  }
});


test("brand product catalogue returns only the selected brand and optional category", () => {
  for (const category of demoCategories) {
    const categoryListings = publishedDemoListings.filter((listing) => listing.categorySlug === category.slug);
    const brandSlug = categoryListings[0]?.brandSlug;
    assert.ok(brandSlug, category.slug + " should have at least one brand");

    const brandProducts = filterDemoListings({ brand: brandSlug });
    assert.ok(brandProducts.length > 0, brandSlug + " should have published products");
    assert.ok(brandProducts.every((listing) => listing.brandSlug === brandSlug));

    const scopedProducts = filterDemoListings({ brand: brandSlug, category: category.slug });
    assert.ok(scopedProducts.length > 0);
    assert.ok(scopedProducts.every((listing) =>
      listing.brandSlug === brandSlug && listing.categorySlug === category.slug,
    ));
  }
});
