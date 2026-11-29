
import assert from "node:assert/strict";
import { after, test } from "node:test";
import mongoose from "mongoose";
import { connectToDatabase } from "./db";

function isLoopbackMongoUri(uri: string): boolean {
  try {
    if (!uri.startsWith("mongodb://")) {
      return false;
    }

    const authority = uri
      .slice("mongodb://".length)
      .split(/[/?#]/, 1)[0];

    // Reject MongoDB connection strings with multiple hosts.
    if (!authority || authority.includes(",")) {
      return false;
    }

    const parsed = new URL(uri);

    return (
      parsed.protocol === "mongodb:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname)
    );
  } catch {
    return false;
  }
}

const uri = process.env.MONGODB_URI;

test("database helper reuses a local MongoDB connection", async () => {
  assert.ok(uri, "MONGODB_URI must be set in the local .env file");

  assert.ok(
    isLoopbackMongoUri(uri),
    "This test only permits a single-host localhost MongoDB URI",
  );

  const [first, second] = await Promise.all([
    connectToDatabase(),
    connectToDatabase(),
  ]);

  assert.strictEqual(
    first,
    second,
    "Concurrent calls should reuse the same Mongoose instance",
  );

  assert.equal(
    first.connection.readyState,
    1,
    "MongoDB connection should be ready",
  );

  assert.ok(
    first.connection.host,
    "MongoDB connection host should be present",
  );
});

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});
