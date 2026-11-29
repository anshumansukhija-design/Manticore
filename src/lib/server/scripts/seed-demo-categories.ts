import "server-only";

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { demoCategories } from "../../sample-products";

export type DemoCategorySeedRecord = {
  name: string;
  slug: string;
  parentId: null;
  description: string;
  sortOrder: number;
  isActive: true;
};

const demoDescription = "Synthetic demo category. Local development fixture only.";

export function createDemoCategorySeed(): DemoCategorySeedRecord[] {
  return demoCategories.map((category, index) => ({
    name: category.name,
    slug: category.slug,
    parentId: null,
    description: demoDescription,
    sortOrder: index,
    isActive: true,
  }));
}

export function assertDemoSeedTarget(uri: string | undefined, confirmed: boolean): void {
  if (!confirmed) {
    throw new Error("Demo seed blocked: pass --confirm-demo-seed to explicitly authorize local fixture updates");
  }

  if (!uri) {
    throw new Error("Demo seed blocked: MONGODB_URI is required");
  }

  let parsed: URL;

  try {
    parsed = new URL(uri);
  } catch {
    throw new Error("Demo seed blocked: MONGODB_URI is not a valid MongoDB URI");
  }

  const loopbackHosts = ["localhost", "127.0.0.1", "[::1]"];

  if (
    parsed.protocol !== "mongodb:" ||
    !loopbackHosts.includes(parsed.hostname) ||
    parsed.pathname !== "/manticore"
  ) {
    throw new Error(
      "Demo seed blocked: only mongodb:// on a loopback host and the exact /manticore database are allowed",
    );
  }
}

export async function seedDemoCategories(confirmed: boolean): Promise<number> {
  const uri = process.env.MONGODB_URI;
  assertDemoSeedTarget(uri, confirmed);

  // Import connection/model modules only after the safety checks. This keeps
  // the pure guard and fixture tests runnable without a database or .env file.
  const [{ connectToDatabase }, { Category }] = await Promise.all([
    import("../db"),
    import("../models/category"),
  ]);

  await connectToDatabase();

  try {
    const records = createDemoCategorySeed();
    await Category.bulkWrite(
      records.map((record) => ({
        updateOne: {
          filter: { slug: record.slug },
          update: {
            $set: {
              name: record.name,
              slug: record.slug,
              parentId: record.parentId,
              description: record.description,
              sortOrder: record.sortOrder,
              isActive: record.isActive,
            },
          },
          upsert: true,
        },
      })),
      { ordered: true },
    );

    return records.length;
  } finally {
    const mongoose = await import("mongoose");
    await mongoose.disconnect();
  }
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : "";
if (fileURLToPath(import.meta.url) === invokedPath) {
  const confirmed = process.argv.includes("--confirm-demo-seed");

  seedDemoCategories(confirmed)
    .then((count) => {
      console.info(`Upserted ${count} synthetic demo categories into local manticore database.`);
    })
    .catch((error: unknown) => {
      console.error(error instanceof Error ? error.message : "Demo category seed failed");
      process.exitCode = 1;
    });
}
