import type { Category } from './categories.types';

export type CategoryWithDepth = { category: Category; depth: number };

/** The categories in tree order (each parent followed by its children, by `sort`), with depth. */
export function flattenTree(categories: Category[]): CategoryWithDepth[] {
  const children = new Map<string | null, Category[]>();
  for (const category of categories) {
    const siblings = children.get(category.parentId) ?? [];
    siblings.push(category);
    children.set(category.parentId, siblings);
  }
  const ids = new Set(categories.map((category) => category.id));
  const result: CategoryWithDepth[] = [];
  const visit = (parentId: string | null, depth: number) => {
    const siblings = [...(children.get(parentId) ?? [])].sort((a, b) => a.sort - b.sort);
    for (const category of siblings) {
      result.push({ category, depth });
      visit(category.id, depth + 1);
    }
  };
  visit(null, 0);
  // A category whose parent isn't in the list is shown as a top-level one.
  for (const [parentId] of children) if (parentId && !ids.has(parentId)) visit(parentId, 0);
  return result;
}

/** The category and its parents, from the top level down to it; empty when it isn't found. */
export function categoryPath(categories: Category[], id: string | null): Category[] {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const path: Category[] = [];
  for (let current = id ? byId.get(id) : undefined; current;) {
    if (path.includes(current)) break;
    path.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return path;
}

/** The direct children of a category, by `sort`. */
export function childCategories(categories: Category[], id: string): Category[] {
  return categories.filter((category) => category.parentId === id).sort((a, b) => a.sort - b.sort);
}
