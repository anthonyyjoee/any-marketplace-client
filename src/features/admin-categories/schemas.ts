import { z } from 'zod';

import { requiredText, slugField } from '@/features/admin-shell';

import { CATEGORY_NAME_MAX_LENGTH } from './admin-categories.constants';
import type { AdminCategory, CategoryInput } from './categories.api';

/* Mirrors the API's category body. Messages are keys under `admin.form.validation`. */

const name = requiredText(CATEGORY_NAME_MAX_LENGTH);
const slug = slugField;

export const categoryFormSchema = z.object({
  name: z.object({ id: name, en: name }),
  slug: z.object({ id: slug, en: slug }),
  /** Empty for a top-level category. */
  parentId: z.string(),
});

export type CategoryFormValues = z.input<typeof categoryFormSchema>;
type CategoryFormOutput = z.output<typeof categoryFormSchema>;

/** The fields an API error can point at, as `body.<path>`. */
export const CATEGORY_FORM_FIELDS = [
  'name.id',
  'name.en',
  'slug.id',
  'slug.en',
  'parentId',
] as const;

export function toFormValues(category?: AdminCategory): CategoryFormValues {
  if (!category) return { name: { id: '', en: '' }, slug: { id: '', en: '' }, parentId: '' };
  return {
    name: { ...category.name },
    slug: { ...category.slug },
    parentId: category.parentId ?? '',
  };
}

export function toCategoryInput({ name, slug, parentId }: CategoryFormOutput): CategoryInput {
  return { name, slug, parentId: parentId || null };
}
