import "server-only";

import { demoCategories } from "../../sample-products";
import type { CategoryTreeNode } from "./category-tree";

export type CategoryNavigationItem = {
  name: string;
  slug: string;
};

export type CategoryPageData = {
  categories: CategoryNavigationItem[];
  source: "local-database" | "synthetic";
};

const syntheticCategories: CategoryNavigationItem[] = demoCategories.map((category) => ({
  name: category.name,
  slug: category.slug,
}));

export function isLocalCategoryReadAllowed(
  enabled: string | undefined,
  uri: string | undefined,
): boolean {
  if (enabled !== "true" || !uri) {
    return false;
  }

  let parsed: URL;

  try {
    parsed = new URL(uri);
  } catch {
    return false;
  }

  return (
    parsed.protocol === "mongodb:" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname) &&
    parsed.pathname === "/manticore"
  );
}

function flattenCategoryTree(roots: CategoryTreeNode[]): CategoryNavigationItem[] {
  const result: CategoryNavigationItem[] = [];
  const pending = [...roots].reverse();

  while (pending.length > 0) {
    const node = pending.pop();

    if (!node) {
      continue;
    }

    result.push({ name: node.name, slug: node.slug });

    for (let index = node.children.length - 1; index >= 0; index -= 1) {
      const child = node.children[index];
      if (child) {
        pending.push(child);
      }
    }
  }

  return result;
}

export async function getCategoryPageData(): Promise<CategoryPageData> {
  if (!isLocalCategoryReadAllowed(
    process.env.MANTICORE_CATEGORY_DB_READS,
    process.env.MONGODB_URI,
  )) {
    return { categories: syntheticCategories, source: "synthetic" };
  }

  try {
    const [{ connectToDatabase }, { getPublicCategoryTree }] = await Promise.all([
      import("../db"),
      import("./category-service"),
    ]);

    await connectToDatabase();
    const tree = await getPublicCategoryTree({ maxNodes: 1000 });
    const categories = flattenCategoryTree(tree);

    if (categories.length === 0) {
      return { categories: syntheticCategories, source: "synthetic" };
    }

    return { categories, source: "local-database" };
  } catch {
    console.warn("Manticore local category data unavailable; using synthetic category fixtures.");
    return { categories: syntheticCategories, source: "synthetic" };
  }
}
