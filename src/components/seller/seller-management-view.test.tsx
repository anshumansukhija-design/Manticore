import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SellerManagementView } from "./seller-management-view";

const date = "2026-12-01T00:00:00.000Z";
const cursor = "c".repeat(24);

test("seller management denies access without exposing data or write controls", () => {
  for (const code of ["unauthenticated", "forbidden"] as const) {
    const html = renderToStaticMarkup(<SellerManagementView overview={{ ok: false, code }} />);
    assert.match(html, /role="alert"/);
    assert.match(html, /An active account session is required/);
    assert.doesNotMatch(html, /Seller identity|Your accessible shops|Finance and payouts|<form|<button|href=/);
  }
  const unavailable = renderToStaticMarkup(<SellerManagementView overview={{ ok: false, code: "unavailable" }} />);
  assert.match(unavailable, /could not be loaded/);
  assert.match(unavailable, /Return to first page/);
  const invalid = renderToStaticMarkup(<SellerManagementView overview={{ ok: false, code: "invalid" }} />);
  assert.match(invalid, /shop page link is invalid/);
});

test("seller workspace renders actual profile and scoped shop state as escaped read-only text", () => {
  const html = renderToStaticMarkup(<SellerManagementView overview={{
    ok: true,
    profile: { profileId: "a".repeat(24), displayName: "Seller <example>", slug: "synthetic-seller", status: "approved", updatedAt: date },
    shops: [{ shopId: "b".repeat(24), name: "Shop & Co", slug: "synthetic-shop", description: "<script>unsafe</script>", status: "draft", updatedAt: date }],
    nextCursor: cursor,
  }} />);
  assert.match(html, /Seller &lt;example&gt;/);
  assert.match(html, /Shop &amp; Co/);
  assert.match(html, /&lt;script&gt;unsafe&lt;\/script&gt;/);
  assert.match(html, /Approved/);
  assert.match(html, /Draft/);
  assert.match(html, /href="\/sell\/application"/);
  assert.match(html, /aria-label="Shop pages"/);
  assert.match(html, /Next page/);
  assert.match(html, /Not available yet/);
  assert.match(html, /<time dateTime=/i);
  assert.doesNotMatch(html, /<script|<form|<button|aaaaaaaaaaaaaaaaaaaaaaaa|bbbbbbbbbbbbbbbbbbbbbbbb|ownerUserId|managementWriteToken/);
});

test("empty and staff-only pages are explicit and preserve pagination recovery", () => {
  const empty = renderToStaticMarkup(<SellerManagementView overview={{ ok: true, profile: null, shops: [], nextCursor: null }} />);
  assert.match(empty, /No seller profile is linked/);
  assert.match(empty, /No accessible shops were found for this account/);
  assert.doesNotMatch(empty, /Commerce operations|Next page/);
  const gap = renderToStaticMarkup(<SellerManagementView hasCursor overview={{ ok: true, profile: null, shops: [], nextCursor: cursor }} />);
  assert.match(gap, /More granted shop records can be checked/);
  assert.match(gap, /First page/);
  assert.match(gap, /Next page/);
});
