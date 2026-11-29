import "server-only";

export type CategoryTreeRecord = {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
};

export type CategoryTreeNode = CategoryTreeRecord & {
  children: CategoryTreeNode[];
};

function compareCategories(left: CategoryTreeNode, right: CategoryTreeNode): number {
  const nameOrder = left.name < right.name ? -1 : left.name > right.name ? 1 : 0;
  const idOrder = left.id < right.id ? -1 : left.id > right.id ? 1 : 0;

  return left.sortOrder - right.sortOrder || nameOrder || idOrder;
}

/**
 * Builds a tree from a complete, bounded category snapshot.
 * The node budget is an operational safeguard; category depth and sibling count
 * are not capped. All graph traversal is iterative to avoid call-stack limits.
 */
export function buildCategoryTree(
  records: readonly CategoryTreeRecord[],
  options: { maxNodes: number },
): CategoryTreeNode[] {
  const { maxNodes } = options;

  if (!Number.isSafeInteger(maxNodes) || maxNodes < 1) {
    throw new RangeError("maxNodes must be a positive safe integer");
  }

  if (records.length > maxNodes) {
    throw new RangeError(`Category snapshot exceeds the ${maxNodes}-node budget`);
  }

  const nodes = new Map<string, CategoryTreeNode>();
  const parentIds = new Map<string, string | null>();

  for (const record of records) {
    if (!record.id.trim()) {
      throw new TypeError("Category ID must not be empty");
    }

    if (nodes.has(record.id)) {
      throw new Error(`Duplicate category ID: ${record.id}`);
    }

    if (!Number.isSafeInteger(record.sortOrder) || record.sortOrder < 0) {
      throw new TypeError(`Invalid sortOrder for category: ${record.id}`);
    }

    nodes.set(record.id, { ...record, children: [] });
    parentIds.set(record.id, record.parentId);
  }

  const roots: CategoryTreeNode[] = [];

  for (const record of records) {
    const node = nodes.get(record.id);

    if (!node) {
      throw new Error(`Category node was not created: ${record.id}`);
    }

    if (record.parentId === null) {
      roots.push(node);
      continue;
    }

    if (record.parentId === record.id) {
      throw new Error(`Category cannot be its own parent: ${record.id}`);
    }

    const parent = nodes.get(record.parentId);

    if (!parent) {
      throw new Error(`Missing parent category ${record.parentId} for ${record.id}`);
    }

    parent.children.push(node);
  }

  const completed = new Set<string>();

  for (const id of nodes.keys()) {
    if (completed.has(id)) {
      continue;
    }

    const path: string[] = [];
    const inPath = new Set<string>();
    let current: string | null = id;

    while (current !== null && !completed.has(current)) {
      if (inPath.has(current)) {
        throw new Error(`Category ancestor cycle detected at ${current}`);
      }

      inPath.add(current);
      path.push(current);
      current = parentIds.get(current) ?? null;
    }

    for (const visitedId of path) {
      completed.add(visitedId);
    }
  }

  roots.sort(compareCategories);
  const pending = [...roots];

  while (pending.length > 0) {
    const node = pending.pop();

    if (!node) {
      continue;
    }

    node.children.sort(compareCategories);
    for (const child of node.children) {
      pending.push(child);
    }
  }

  return roots;
}
