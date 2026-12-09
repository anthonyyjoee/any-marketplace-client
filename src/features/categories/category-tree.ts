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
