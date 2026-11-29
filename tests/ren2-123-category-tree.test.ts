import assert from "node:assert/strict";
import test from "node:test";
import { buildCategoryTree, filterCategoryTree, type CategoryTreeItem } from "../src/features/admin/taxonomy-tree";

const categories: CategoryTreeItem[] = [
  { id: "shirts", code: "shirts", name: "Shirts", parentId: "apparel" },
  { id: "home", code: "home", name: "Home" },
  { id: "apparel", code: "apparel", name: "Apparel" },
  { id: "dresses", code: "dresses", name: "Dresses", parentId: "apparel" },
];

test("taxonomy hierarchy nests and sorts categories without depending on API response order", () => {
  const tree = buildCategoryTree(categories);
  assert.deepEqual(tree.map(({ category }) => category.id), ["apparel", "home"]);
  assert.deepEqual(tree[0]?.children.map(({ category }) => category.id), ["dresses", "shirts"]);
});

test("category filtering preserves ancestor paths and reveals children of a matching parent", () => {
  const tree = buildCategoryTree(categories);
  const leafMatch = filterCategoryTree(tree, category => category.id === "shirts");
  assert.deepEqual(leafMatch.map(({ category }) => category.id), ["apparel"]);
  assert.deepEqual(leafMatch[0]?.children.map(({ category }) => category.id), ["shirts"]);
  const parentMatch = filterCategoryTree(tree, category => category.id === "apparel");
  assert.deepEqual(parentMatch[0]?.children.map(({ category }) => category.id), ["dresses", "shirts"]);
});

test("orphaned and cyclic parent references stay visible without recursive loops", () => {
  const tree = buildCategoryTree([
    { id: "orphan", code: "orphan", name: "Orphan", parentId: "missing" },
    { id: "cycle-a", code: "cycle_a", name: "Cycle A", parentId: "cycle-b" },
    { id: "cycle-b", code: "cycle_b", name: "Cycle B", parentId: "cycle-a" },
  ]);
  const collect = (nodes: ReturnType<typeof buildCategoryTree>): string[] => nodes.flatMap(node => [node.category.id, ...collect(node.children)]);
  assert.deepEqual(new Set(collect(tree)), new Set(["orphan", "cycle-a", "cycle-b"]));
});
