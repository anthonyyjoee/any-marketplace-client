import { describe, expect, it } from 'vitest';

import { CATEGORY_NAME_MAX_LENGTH } from './admin-categories.constants';
import { buildCategory } from './categories.fixtures';
import { categoryFormSchema, toCategoryInput, toFormValues } from './schemas';

const valid = {
  name: { id: 'Kopi', en: 'Coffee' },
  slug: { id: 'kopi', en: 'coffee' },
  parentId: '',
};

function issues(values: unknown) {
  const result = categoryFormSchema.safeParse(values);
  return result.success
    ? {}
    : Object.fromEntries(result.error.issues.map((i) => [i.path.join('.'), i.message]));
}

describe('categoryFormSchema', () => {
  it('trims names and lowercases slugs, as the API does', () => {
    const values = categoryFormSchema.parse({
      ...valid,
      name: { id: ' Kopi ', en: 'Coffee' },
      slug: { id: ' Kopi-Arabika ', en: 'coffee' },
    });

    expect(values.name.id).toBe('Kopi');
    expect(values.slug.id).toBe('kopi-arabika');
  });

  it('names each problem with a message key', () => {
    expect(
      issues({
        name: { id: '', en: 'x'.repeat(CATEGORY_NAME_MAX_LENGTH + 1) },
        slug: { id: 'kopi arabika', en: 'coffee--beans' },
        parentId: '',
      }),
    ).toEqual({
      'name.id': 'required',
      'name.en': 'tooLong',
      'slug.id': 'slugFormat',
      'slug.en': 'slugFormat',
    });
  });
});

describe('toFormValues / toCategoryInput', () => {
  it('starts a new category empty and at the top level', () => {
    expect(toCategoryInput(categoryFormSchema.parse({ ...valid }))).toEqual({
      ...valid,
      parentId: null,
    });
    expect(toFormValues()).toEqual({
      name: { id: '', en: '' },
      slug: { id: '', en: '' },
      parentId: '',
    });
  });

  it('round-trips an existing subcategory', () => {
    const category = buildCategory({ parentId: buildCategory().id });

    expect(toCategoryInput(categoryFormSchema.parse(toFormValues(category)))).toEqual({
      name: category.name,
      slug: category.slug,
      parentId: category.parentId,
    });
  });
});
