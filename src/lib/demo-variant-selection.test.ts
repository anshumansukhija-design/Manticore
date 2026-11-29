import assert from "node:assert/strict";
import test from "node:test";
import {
  getDemoVariantOptions,
  getInitialDemoVariant,
  resolveDemoVariant,
} from "./demo-variant-selection";

test("trims, deduplicates and bounds display options", () => {
  assert.deepEqual(
    getDemoVariantOptions([" Small ", "Small", "", "Large", " ".repeat(3), "XL"]),
    ["Small", "Large", "XL"],
  );
  assert.equal(getDemoVariantOptions(Array.from({ length: 20 }, (_, i) => "Option " + i)).length, 12);
  assert.deepEqual(getDemoVariantOptions(["x".repeat(81), "Valid"]), ["Valid"]);
});

test("uses the first valid option as initial choice", () => {
  assert.equal(getInitialDemoVariant(["", "Medium", "Large"]), "Medium");
  assert.equal(getInitialDemoVariant([]), null);
});

test("preserves a valid selection and falls back for invalid values", () => {
  assert.equal(resolveDemoVariant(["Small", "Large"], "Large"), "Large");
  assert.equal(resolveDemoVariant(["Small", "Large"], "Unknown"), "Small");
  assert.equal(resolveDemoVariant([], "Unknown"), null);
});
