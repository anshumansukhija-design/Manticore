import "server-only";

import { demoCategories } from "../../sample-products";
import type { CategoryTreeNode } from "./category-tree";

export type CategoryNavigationNode = {
  name: string;
  slug: string;
  children: CategoryNavigationNode[];
};

export type CategoryNavigationItem = {
  name: string;
  slug: string;
};

export type CategoryPageData = {
  tree: CategoryNavigationNode[];
  categories: CategoryNavigationItem[];
  source: "local-database" | "synthetic";
};

const syntheticTree: CategoryNavigationNode[] = demoCategories.map((category) => ({
  name: category.name,
  slug: category.slug,
  children: [],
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

/** Copy the validated tree iteratively so UI data preserves arbitrary depth safely. */
function copyCategoryTree(roots: CategoryTreeNode[]): CategoryNavigationNode[] {
  const result: CategoryNavigationNode[] = roots.map((root) => ({
    name: root.name,
    slug: root.slug,
    children: [],
  }));
  const pending = roots.map((source, index) => ({
    source,
    target: result[index],
  })).reverse();

  while (pending.length > 0) {
    const current = pending.pop();
    if (!current?.target) continue;

    for (const child of current.source.children) {
      const targetChild: CategoryNavigationNode = {
        name: child.name,
        slug: child.slug,
        children: [],
      };
      current.target.children.push(targetChild);
      pending.push({ source: child, target: targetChild });
    }
  }

  return result;
}

/** Flat compatibility list for lookup/search; traversal has no depth limit. */
function flattenCategoryTree(roots: CategoryNavigationNode[]): CategoryNavigationItem[] {
  const result: CategoryNavigationItem[] = [];
  const pending = [...roots].reverse();
  const visited = new Set<string>();

  while (pending.length > 0) {
    const node = pending.pop();
    if (!node || visited.has(node.slug)) continue;
    visited.add(node.slug);
    result.push({ name: node.name, slug: node.slug });

    for (let index = node.children.length - 1; index >= 0; index -= 1) {
      const child = node.children[index];
      if (child) pending.push(child);
    }
  }

  return result;
}

function syntheticPageData(): CategoryPageData {
  return {
    tree: syntheticTree,
    categories: flattenCategoryTree(syntheticTree),
    source: "synthetic",
  };
}

export async function getCategoryPageData(): Promise<CategoryPageData> {
  if (!isLocalCategoryReadAllowed(
    process.env.MANTICORE_CATEGORY_DB_READS,
    process.env.MONGODB_URI,
  )) {
    return syntheticPageData();
  }

  try {
    const [{ connectToDatabase }, { getPublicCategoryTree }] = await Promise.all([
      import("../db"),
      import("./category-service"),
    ]);

    await connectToDatabase();
    const categoryTree = await getPublicCategoryTree({ maxNodes: 1000 });
    const tree = copyCategoryTree(categoryTree);
    const categories = flattenCategoryTree(tree);

    if (categories.length === 0) {
      return syntheticPageData();
    }

    return { tree, categories, source: "local-database" };
  } catch {
    console.warn("Manticore local category data unavailable; using synthetic category fixtures.");
    return syntheticPageData();
  }
}
