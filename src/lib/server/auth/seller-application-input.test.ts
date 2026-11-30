import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSellerApplicationInput } from "./seller-application-input";

test("accepts and normalizes the allowed applicant fields", () => {
  const result = parseSellerApplicationInput({
    businessName: "  Sample Store  ",
    sellerType: "business",
  });
  assert.equal(result.success, true);
  if (result.success) {
    assert.deepEqual(result.data, {
      businessName: "Sample Store",
      sellerType: "business",
    });
  }
});

test("accepts individual seller applications", () => {
  assert.equal(parseSellerApplicationInput({
    businessName: "A B",
    sellerType: "individual",
  }).success, true);
});

test("rejects empty, too-short and too-long business names", () => {
  for (const businessName of ["", " ", "A", "x".repeat(161)]) {
    assert.equal(parseSellerApplicationInput({
      businessName,
      sellerType: "business",
    }).success, false);
  }
  assert.equal(parseSellerApplicationInput({
    businessName: "x".repeat(160),
    sellerType: "business",
  }).success, true);
});

test("rejects unknown seller type and non-object inputs", () => {
  assert.equal(parseSellerApplicationInput({
    businessName: "Sample Store",
    sellerType: "admin",
  }).success, false);
  for (const value of [null, undefined, "business", 42, []]) {
    assert.equal(parseSellerApplicationInput(value).success, false);
  }
});

test("strict input rejects account identity, lifecycle and privilege fields", () => {
  const valid = { businessName: "Sample Store", sellerType: "business" };
  for (const field of ["userId", "status", "reviewedBy", "sellerProfileId", "role", "accessGrant", "ownerUserId"]) {
    assert.equal(parseSellerApplicationInput({ ...valid, [field]: "client-value" }).success, false, field);
  }
});
