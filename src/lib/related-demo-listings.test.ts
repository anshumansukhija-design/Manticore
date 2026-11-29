import assert from "node:assert/strict";
import test from "node:test";
import { demoListings, publishedDemoListings } from "@/lib/sample-products";
import { getRelatedDemoListings } from "./related-demo-listings";

test("returns only unique published listings from the current category", () => {
  const current = publishedDemoListings[0];
  assert.ok(current);

  const related = getRelatedDemoListings(current);
  assert.equal(related.length, 4);
  assert.ok(related.every((listing) =>
    listing.status === "published" &&
    listing.categorySlug === current.categorySlug &&
    listing.slug !== current.slug,
  ));
  assert.equal(new Set(related.map((listing) => listing.slug)).size, related.length);
});

test("prefers same-brand items and produces stable results", () => {
  const current = publishedDemoListings.find((listing) =>
    publishedDemoListings.some((candidate) =>
      candidate.categorySlug === listing.categorySlug &&
      candidate.brandSlug === listing.brandSlug &&
      candidate.slug !== listing.slug,
    ),
  );
  assert.ok(current);

  const first = getRelatedDemoListings(current);
  const second = getRelatedDemoListings(current);
  assert.deepEqual(first, second);

  const sameBrand = publishedDemoListings.filter((listing) =>
    listing.categorySlug === current.categorySlug &&
    listing.brandSlug === current.brandSlug &&
    listing.slug !== current.slug,
  );
  assert.ok(sameBrand.length > 0);
  assert.equal(first[0]?.brandSlug, current.brandSlug);
});

test("bounds the requested number of results", () => {
  const current = publishedDemoListings[0];
  assert.ok(current);

  assert.equal(getRelatedDemoListings(current, 0).length, 1);
  assert.equal(getRelatedDemoListings(current, 100).length, 12);
  assert.equal(getRelatedDemoListings(current, 2.5).length, 4);
});

test("does not return related items for a non-published current listing", () => {
  const draft = demoListings.find((listing) => listing.status === "draft");
  assert.ok(draft);
  assert.deepEqual(getRelatedDemoListings(draft), []);
});

test("returns an empty list when the category has no published candidates", () => {
  const published = publishedDemoListings[0];
  assert.ok(published);
  const current = { ...published, categorySlug: "unknown-demo-category" };
  assert.deepEqual(getRelatedDemoListings(current), []);
});
