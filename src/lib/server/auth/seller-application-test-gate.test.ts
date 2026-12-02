import assert from "node:assert/strict";
import { test } from "node:test";

import {
  isSellerApplicationTestEnabled,
  isSellerApplicationTestOriginAllowed,
} from "./seller-application-test-gate";

const environment = {
  NODE_ENV: "development",
  MANTICORE_SELLER_APPLICATION_TEST_UI: "1",
  MONGODB_URI:
    "mongodb://127.0.0.1:27017/manticore_test?directConnection=true",
};

test("seller test UI requires explicit isolated development configuration", () => {
  assert.equal(
    isSellerApplicationTestEnabled(environment),
    true,
  );

  for (const changes of [
    { NODE_ENV: "production" },
    { NODE_ENV: "test" },
    { NODE_ENV: undefined },
    {
      MANTICORE_SELLER_APPLICATION_TEST_UI:
        undefined,
    },
    {
      MANTICORE_SELLER_APPLICATION_TEST_UI:
        "0",
    },
    { MONGODB_URI: undefined },
    {
      MONGODB_URI:
        "mongodb://127.0.0.1:27017/manticore",
    },
    {
      MONGODB_URI:
        "mongodb://remote.example.test/manticore_test",
    },
    {
      MONGODB_URI:
        "mongodb+srv://example.test/manticore_test",
    },
    {
      MONGODB_URI:
        "mongodb://127.0.0.1:27017/manticore_test",
    },
  ]) {
    assert.equal(
      isSellerApplicationTestEnabled({
        ...environment,
        ...changes,
      }),
      false,
    );
  }

  assert.equal(
    isSellerApplicationTestEnabled({}),
    false,
  );
});

test("seller test mutations require the exact configured HTTPS origin", () => {
  const origin = "https://example.test";

  assert.equal(
    isSellerApplicationTestOriginAllowed(
      origin, origin, "same-origin",
    ),
    true,
  );

  for (const [configured, received, site] of [
    [undefined, origin, "same-origin"],
    [origin, null, "same-origin"],
    [origin, "https://foreign.test", "same-origin"],
    [origin, origin, "cross-site"],
    ["http://example.test", "http://example.test", "same-origin"],
    [origin + "/other", origin, "same-origin"],
    [origin + "?x=1", origin, "same-origin"],
    ["https://user@example.test", origin, "same-origin"],
  ] as const) {
    assert.equal(
      isSellerApplicationTestOriginAllowed(
        configured, received, site,
      ),
      false,
    );
  }
});
