import { describe, expect, it } from 'vitest';

import { buildCategory } from './categories.fixtures';
import { categoryOptions, movedOrder, parentChoices, toCategoryRows } from './category-tree';

const drinks = buildCategory({ name: { id: 'Minuman', en: 'Drinks' }, sort: 2, childCount: 2 });
const snacks = buildCategory({ name: { id: 'Camilan', en: 'Snacks' }, sort: 1 });
const tea = buildCategory({ parentId: drinks.id, name: { id: 'Teh', en: 'Tea' }, sort: 2 });
const coffee = buildCategory({ parentId: drinks.id, name: { id: 'Kopi', en: 'Coffee' }, sort: 1 });
const categories = [drinks, tea, snacks, coffee];

describe('toCategoryRows', () => {
  it('lists top-level categories by position, each followed by its subcategories', () => {
    const rows = toCategoryRows(categories);

    expect(rows.map(({ category }) => category.name.en)).toEqual([
      'Snacks',
      'Drinks',
      'Coffee',
      'Tea',
    ]);
    expect(rows.map(({ parentName }) => parentName)).toEqual([null, null, 'Minuman', 'Minuman']);
  });

  it('only lets a category move within its siblings', () => {
    const moves = toCategoryRows(categories).map(({ canMoveUp, canMoveDown }) => [
      canMoveUp,
      canMoveDown,
    ]);

    expect(moves).toEqual([
      [false, true],
      [true, false],
      [false, true],
      [true, false],
    ]);
  });
});

describe('movedOrder', () => {
  it('swaps a category with the sibling above or below it', () => {
    expect(movedOrder(categories, tea, -1)).toEqual([tea.id, coffee.id]);
    expect(movedOrder(categories, snacks, 1)).toEqual([drinks.id, snacks.id]);
  });

  it('gives nothing when the category is already at that end', () => {
    expect(movedOrder(categories, coffee, -1)).toBeNull();
    expect(movedOrder(categories, drinks, 1)).toBeNull();
  });
});

describe('parentChoices', () => {
  it('offers top-level categories by position', () => {
    expect(parentChoices(categories)).toEqual([snacks, drinks]);
  });

  it('never offers the category being edited', () => {
    expect(parentChoices(categories, snacks)).toEqual([drinks]);
  });

  it('offers nothing for a category with subcategories, which stays at the top', () => {
    expect(parentChoices(categories, drinks)).toEqual([]);
  });
});

describe('categoryOptions', () => {
  it('names subcategories after their parent, in store order', () => {
    expect(categoryOptions(categories).map(({ label }) => label)).toEqual([
      'Camilan',
      'Minuman',
      'Minuman › Kopi',
      'Minuman › Teh',
    ]);
  });
});
