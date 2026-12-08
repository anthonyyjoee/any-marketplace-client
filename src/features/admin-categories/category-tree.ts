import type { AdminCategory } from './categories.api';

/** One line of the category list: subcategories follow their parent. */
export type CategoryRow = {
  category: AdminCategory;
  /** Set for a subcategory: its parent's (Indonesian) name. */
  parentName: string | null;
  canMoveUp: boolean;
  canMoveDown: boolean;
};

const byPosition = (a: AdminCategory, b: AdminCategory) =>
  a.sort - b.sort || a.name.id.localeCompare(b.name.id);

function childrenOf(categories: readonly AdminCategory[], parentId: string | null) {
  return categories.filter((category) => category.parentId === parentId).sort(byPosition);
}

/** Categories in the order the store shows them, each top-level one followed by its children. */
export function toCategoryRows(categories: readonly AdminCategory[]): CategoryRow[] {
  const toRows = (list: AdminCategory[], parentName: string | null) =>
    list.map((category, index) => ({
      category,
      parentName,
      canMoveUp: index > 0,
      canMoveDown: index < list.length - 1,
    }));

  return toRows(childrenOf(categories, null), null).flatMap((row) => [
    row,
    ...toRows(childrenOf(categories, row.category.id), row.category.name.id),
  ]);
}

/**
 * The ids of a category and its siblings after moving it one place up (-1) or down (1), as the
 * reorder endpoint takes them; null when it is already at that end.
 */
export function movedOrder(
  categories: readonly AdminCategory[],
  category: AdminCategory,
  offset: -1 | 1,
): string[] | null {
  const ids = childrenOf(categories, category.parentId).map(({ id }) => id);
  const from = ids.indexOf(category.id);
  const to = from + offset;
  if (from < 0 || to < 0 || to >= ids.length) return null;
  [ids[from], ids[to]] = [ids[to] as string, ids[from] as string];
  return ids;
}

/**
 * Categories that can be the parent of `editing` (or of a new category): top-level ones, never
 * itself. Subcategories go one level deep, so a category with children has none.
 */
export function parentChoices(
  categories: readonly AdminCategory[],
  editing?: AdminCategory,
): AdminCategory[] {
  if (editing && editing.childCount > 0) return [];
  return childrenOf(categories, null).filter((category) => category.id !== editing?.id);
}

/** Choices for a product's category, in store order: "Minuman", then "Minuman › Kopi". */
export function categoryOptions(
  categories: readonly AdminCategory[],
): { value: string; label: string }[] {
  return toCategoryRows(categories).map(({ category, parentName }) => ({
    value: category.id,
    label: parentName ? `${parentName} › ${category.name.id}` : category.name.id,
  }));
}
