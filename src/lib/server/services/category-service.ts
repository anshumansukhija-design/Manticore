import "server-only";

import { Category } from "../models/category";
import { buildCategoryTree, type CategoryTreeNode } from "./category-tree";

type CategoryDocument = {
  _id: { toString(): string };
  parentId: { toString(): string } | null;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
};

function retainActiveBranches(nodes: CategoryTreeNode[]): CategoryTreeNode[] {
  const roots: CategoryTreeNode[] = [];
  const pending: Array<{ node: CategoryTreeNode; parent: CategoryTreeNode | null }> = [];

  for (let index = nodes.length - 1; index >= 0; index -= 1) {
    const node = nodes[index];
    if (node) {
      pending.push({ node, parent: null });
    }
  }

  while (pending.length > 0) {
    const entry = pending.pop();

    if (!entry) {
      continue;
    }

    const { node, parent } = entry;

    if (!node.isActive) {
      continue;
    }

    const children = node.children;
    node.children = [];

    if (parent) {
      parent.children.push(node);
    } else {
      roots.push(node);
    }

    for (let index = children.length - 1; index >= 0; index -= 1) {
      const child = children[index];
      if (child) {
        pending.push({ node: child, parent: node });
      }
    }
  }

  return roots;
}

/**
 * Reads a bounded category snapshot and returns active public branches.
 * Every ancestor of a returned category must also be active.
 */
export async function getPublicCategoryTree(options: {
  maxNodes: number;
}): Promise<CategoryTreeNode[]> {
  const { maxNodes } = options;

  if (!Number.isSafeInteger(maxNodes) || maxNodes < 1 || maxNodes >= Number.MAX_SAFE_INTEGER) {
    throw new RangeError("maxNodes must be a positive safe integer below Number.MAX_SAFE_INTEGER");
  }

  const documents = (await Category.find({})
    .select("_id name slug parentId sortOrder isActive")
    .sort({ _id: 1 })
    .limit(maxNodes + 1)
    .lean()
    .exec()) as CategoryDocument[];

  if (documents.length > maxNodes) {
    throw new RangeError(`Category snapshot exceeds the ${maxNodes}-node budget`);
  }

  const records = documents.map((document) => ({
    id: document._id.toString(),
    parentId: document.parentId?.toString() ?? null,
    name: document.name,
    slug: document.slug,
    sortOrder: document.sortOrder,
    isActive: document.isActive,
  }));

  const tree = buildCategoryTree(records, { maxNodes });

  return retainActiveBranches(tree);
}
