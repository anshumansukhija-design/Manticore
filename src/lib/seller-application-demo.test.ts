import assert from "node:assert/strict";
import { test } from "node:test";

import {
  parseDemoSellerApplication,
  changeDemoSellerApplication,
} from "./seller-application-demo";

const fields = {
  businessName: "Example Seller",
  sellerType: "business",
};

test("demo creates a normalized synthetic draft", () => {
  const draft = changeDemoSellerApplication(
    null, "save", {
      ...fields,
      businessName: " Example Seller ",
    },
  );

  assert.deepEqual(draft, {
    ...fields,
    status: "draft",
    version: 1,
  });

  assert.deepEqual(
    parseDemoSellerApplication(JSON.stringify(draft)),
    draft,
  );
});

test("demo rejects invalid details and injected authority", () => {
  for (const input of [
    { ...fields, businessName: "" },
    { ...fields, sellerType: "unknown" },
    { ...fields, approved: true },
    { ...fields, userId: "fake-user" },
    { ...fields, status: "approved" },
  ]) {
    assert.equal(
      changeDemoSellerApplication(
        null, "save", input,
      ),
      null,
    );
  }
});

test("demo submission requires a saved matching draft", () => {
  const draft = changeDemoSellerApplication(
    null, "save", fields,
  );

  assert.ok(draft);

  assert.equal(
    changeDemoSellerApplication(
      null, "submit", fields,
    ),
    null,
  );

  assert.equal(
    changeDemoSellerApplication(
      draft, "submit", {
        ...fields,
        businessName: "Unsaved name",
      },
    ),
    null,
  );

  const submitted =
    changeDemoSellerApplication(
      draft, "submit", fields,
    );

  assert.equal(submitted?.status, "submitted");

  assert.equal(
    changeDemoSellerApplication(
      submitted, "save", fields,
    ),
    null,
  );
});

test("demo withdrawal and restart preserve version progression", () => {
  const draft = changeDemoSellerApplication(
    null, "save", fields,
  );

  assert.equal(
    changeDemoSellerApplication(
      draft, "withdraw", fields,
    ),
    null,
  );

  const submitted =
    changeDemoSellerApplication(
      draft, "submit", fields,
    );

  const withdrawn =
    changeDemoSellerApplication(
      submitted, "withdraw", fields,
    );

  assert.equal(withdrawn?.status, "withdrawn");

  const restarted =
    changeDemoSellerApplication(
      withdrawn, "save", fields,
    );

  assert.equal(restarted?.status, "draft");
  assert.equal(restarted?.version, 2);
});

test("demo storage rejects corrupt and fabricated states", () => {
  for (const value of [
    null,
    "",
    "not-json",
    "x".repeat(2049),
    JSON.stringify({
      ...fields,
      version: 1,
      status: "approved",
    }),
    JSON.stringify({
      ...fields,
      version: 0,
      status: "draft",
    }),
    JSON.stringify({
      ...fields,
      version: 1,
      status: "draft",
      sellerProfileId: "fake-profile",
    }),
  ]) {
    assert.equal(
      parseDemoSellerApplication(value),
      null,
    );
  }
});
