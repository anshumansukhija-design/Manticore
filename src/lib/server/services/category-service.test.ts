import assert from "node:assert/strict";
import { test } from "node:test";
import { Category } from "../models/category";
import { demoCategories } from "../../sample-products";
import { getPublicCategoryTree } from "./category-service";
import {
  getCategoryPageData,
  isLocalCategoryReadAllowed,
} from "./category-page-data";

type TestCategoryDocument = {
  _id: { toString(): string };
  parentId: { toString(): string } | null;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
};

type QueryStub = {
  select: (selection: string) => QueryStub;
  sort: (sort: Record<string, number>) => QueryStub;
  limit: (limit: number) => QueryStub;
  lean: () => QueryStub;
  exec: () => Promise<TestCategoryDocument[]>;
};

function document(
  id: string,
  parentId: string | null,
  isActive: boolean,
  sortOrder = 0,
): TestCategoryDocument {
  return {
    _id: { toString: () => id },
    parentId: parentId === null ? null : { toString: () => parentId },
    name: id,
    slug: id,
    sortOrder,
    isActive,
  };
}

test("queries a bounded snapshot and omits inactive branches from the public tree", async () => {
  const originalFind = Category.find;
  let documents = [
    document("root", null, true),
    document("child", "root", true, 1),
    document("leaf", "child", true),
    document("hidden", "root", false),
    document("hidden-child", "hidden", true),
    document("inactive-root", null, false),
    document("inactive-child", "inactive-root", true),
  ];
  let queryFilter: unknown;
  let selection = "";
  let sort: Record<string, number> = {};
  let limit = 0;

  const query: QueryStub = {
    select(value) {
      selection = value;
      return this;
    },
    sort(value) {
      sort = value;
      return this;
    },
    limit(value) {
      limit = value;
      return this;
    },
    lean() {
      return this;
    },
    async exec() {
      return documents;
    },
  };

  Category.find = ((filter: unknown) => {
    queryFilter = filter;
    return query;
  }) as typeof Category.find;

  try {
    const tree = await getPublicCategoryTree({ maxNodes: 10 });

    assert.deepEqual(queryFilter, {});
    assert.equal(selection, "_id name slug parentId sortOrder isActive");
    assert.deepEqual(sort, { _id: 1 });
    assert.equal(limit, 11);
    assert.deepEqual(
      tree.map((node) => ({
        id: node.id,
        children: node.children.map((child) => ({
          id: child.id,
          children: child.children.map((grandchild) => grandchild.id),
        })),
      })),
      [
        {
          id: "root",
          children: [{ id: "child", children: ["leaf"] }],
        },
      ],
    );

    documents = Array.from({ length: 11 }, (_, index) =>
      document(`category-${index}`, null, true),
    );

    await assert.rejects(getPublicCategoryTree({ maxNodes: 10 }), /node budget/);
  } finally {
    Category.find = originalFind;
  }
});

import {
  getCategoryPageData,
  isLocalCategoryReadAllowed,
} from "./category-page-data";

test("local category reads require an explicit flag and a loopback manticore database", () => {
  const localUri = "mongodb://127.0.0.1:27017/manticore";

  assert.equal(isLocalCategoryReadAllowed(undefined, localUri), false);
  assert.equal(isLocalCategoryReadAllowed("false", localUri), false);
  assert.equal(isLocalCategoryReadAllowed("true", undefined), false);
  assert.equal(isLocalCategoryReadAllowed("true", "mongodb://db.example.com/manticore"), false);
  assert.equal(isLocalCategoryReadAllowed("true", "mongodb://127.0.0.1/manticore_test"), false);
  assert.equal(isLocalCategoryReadAllowed("true", "mongodb+srv://cluster.example.com/manticore"), false);
  assert.equal(isLocalCategoryReadAllowed("true", localUri), true);
});

test("disabled database reads return the deterministic synthetic category fallback", async () => {
  const originalFlag = process.env.MANTICORE_CATEGORY_DB_READS;
  const originalUri = process.env.MONGODB_URI;
  delete process.env.MANTICORE_CATEGORY_DB_READS;
  delete process.env.MONGODB_URI;

  try {
    const result = await getCategoryPageData();

    assert.equal(result.source, "synthetic");
    assert.deepEqual(
      result.categories,
      demoCategories.map((category) => ({ name: category.name, slug: category.slug })),
    );
  } finally {
    if (originalFlag === undefined) {
      delete process.env.MANTICORE_CATEGORY_DB_READS;
    } else {
      process.env.MANTICORE_CATEGORY_DB_READS = originalFlag;
    }

    if (originalUri === undefined) {
      delete process.env.MONGODB_URI;
    } else {
      process.env.MONGODB_URI = originalUri;
    }
  }
});
