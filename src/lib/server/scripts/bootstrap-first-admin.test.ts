import assert from "node:assert/strict";
import { test } from "node:test";
import { runFirstAdminBootstrapCommand } from "./bootstrap-first-admin";

test("bootstrap CLI refuses missing confirmation, invalid provider and extra arguments without connecting", async () => {
  const originalError = console.error;
  console.error = () => undefined;
  try {
    assert.equal(await runFirstAdminBootstrapCommand([]), 2);
    assert.equal(await runFirstAdminBootstrapCommand(["google"]), 2);
    assert.equal(await runFirstAdminBootstrapCommand(["facebook", "--confirm-first-admin-bootstrap"]), 2);
    assert.equal(
      await runFirstAdminBootstrapCommand(["google", "--confirm-first-admin-bootstrap", "extra"]),
      2,
    );
  } finally {
    console.error = originalError;
  }
});
