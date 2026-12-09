import { describe, expect, it } from 'vitest';

import type { Category } from './categories.types';
import { flattenTree } from './category-tree';

const category = (id: string, parentId: string | null, sort: number): Category => ({
  id,
  parentId,
  name: id,
  slug: id,
  sort,
});

describe('flattenTree', () => {
  it('puts children right after their parent, each level by sort', () => {
    const tree = flattenTree([
      category('tea', null, 2),
      category('arabica', 'coffee', 1),
      category('coffee', null, 1),
      category('robusta', 'coffee', 0),
    ]);
    expect(tree.map(({ category: c, depth }) => `${c.id}:${depth}`)).toEqual([
      'coffee:0',
      'robusta:1',
      'arabica:1',
      'tea:0',
    ]);
  });

  it('keeps a category whose parent is missing', () => {
    expect(flattenTree([category('orphan', 'gone', 0)])).toEqual([
      { category: category('orphan', 'gone', 0), depth: 0 },
    ]);
  });
});
