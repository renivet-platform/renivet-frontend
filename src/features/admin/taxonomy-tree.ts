export interface CategoryTreeItem {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly parentId?: string | null;
}

export interface CategoryTreeNode<T extends CategoryTreeItem = CategoryTreeItem> {
  readonly category: T;
  readonly children: CategoryTreeNode<T>[];
}

type MutableNode<T extends CategoryTreeItem> = {
  category: T;
  children: MutableNode<T>[];
};

function byName<T extends CategoryTreeItem>(left: MutableNode<T>, right: MutableNode<T>): number {
  return left.category.name.toLocaleLowerCase().localeCompare(right.category.name.toLocaleLowerCase());
}

/** Builds a display-only hierarchy; server data remains authoritative for every action. */
export function buildCategoryTree<T extends CategoryTreeItem>(items: readonly T[]): CategoryTreeNode<T>[] {
  const nodes = new Map(items.map(category => [category.id, { category, children: [] as MutableNode<T>[] }]));
  const roots: MutableNode<T>[] = [];

  for (const node of nodes.values()) {
    const parentId = node.category.parentId;
    const parent = parentId ? nodes.get(parentId) : undefined;
    if (parent && parent !== node) parent.children.push(node);
    else roots.push(node);
  }

  const visited = new Set<string>();
  function materialize(node: MutableNode<T>, ancestors: ReadonlySet<string>): CategoryTreeNode<T> | null {
    const id = node.category.id;
    if (ancestors.has(id) || visited.has(id)) return null;
    visited.add(id);
    const nextAncestors = new Set(ancestors).add(id);
    return {
      category: node.category,
      children: node.children.sort(byName)
        .map(child => materialize(child, nextAncestors))
        .filter((child): child is CategoryTreeNode<T> => child !== null),
    };
  }

  const tree = roots.sort(byName).map(root => materialize(root, new Set()))
    .filter((node): node is CategoryTreeNode<T> => node !== null);
  for (const node of [...nodes.values()].sort(byName)) {
    if (!visited.has(node.category.id)) {
      const orphanRoot = materialize(node, new Set());
      if (orphanRoot) tree.push(orphanRoot);
    }
  }
  return tree;
}

/** Retains ancestors for context; matching a parent keeps its complete subtree visible. */
export function filterCategoryTree<T extends CategoryTreeItem>(
  nodes: readonly CategoryTreeNode<T>[],
  matches: (category: T) => boolean,
): CategoryTreeNode<T>[] {
  return nodes.flatMap(node => {
    if (matches(node.category)) return [node];
    const children = filterCategoryTree(node.children, matches);
    return children.length ? [{ ...node, children }] : [];
  });
}
