import assert from "node:assert/strict";
import test from "node:test";
import { sellerListingDraftInput } from "./seller-listing-draft-input";

const draft = {
  productId: "0123456789abcdef01234567",
  sellerSku: " demo-01 ",
  priceMinor: 129900,
  currency: "inr",
  condition: "new",
};

test("draft input normalizes SKU and currency and accepts a base product or variant", () => {
  const parsed = sellerListingDraftInput.parse(draft);
  assert.equal(parsed.sellerSku, "DEMO-01");
  assert.equal(parsed.currency, "INR");
  assert.equal(parsed.variantId, undefined);
  const variantId = "abcdef0123456789abcdef01";
  assert.equal(sellerListingDraftInput.parse({ ...draft, variantId }).variantId, variantId);
});

test("draft input rejects caller-supplied ownership, lifecycle and unknown fields", () => {
  for (const key of ["sellerId", "shopId", "status", "approvedBy", "unexpected"]) {
    assert.equal(sellerListingDraftInput.safeParse({ ...draft, [key]: "active" }).success, false, key);
  }
});

test("draft input accepts zero and rejects malformed monetary and catalogue fields", () => {
  assert.equal(sellerListingDraftInput.parse({ ...draft, priceMinor: 0 }).priceMinor, 0);
  for (const patch of [
    { priceMinor: -1 }, { priceMinor: 1.5 }, { priceMinor: "100" },
    { priceMinor: Number.MAX_SAFE_INTEGER + 1 }, { currency: "₹" },
    { productId: "unknown" }, { variantId: "" }, { condition: "approved" },
    { sellerSku: "  " }, { sellerSku: "-A" }, { sellerSku: "A".repeat(81) },
  ]) {
    assert.equal(sellerListingDraftInput.safeParse({ ...draft, ...patch }).success, false);
  }
});
