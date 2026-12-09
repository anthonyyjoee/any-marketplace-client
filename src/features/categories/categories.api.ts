import 'server-only';

import type { Locale } from '@/i18n/routing';
import { serverApi } from '@/lib/api/server';

import type { Category } from './categories.types';

/** Cache tag the API revalidates when categories change. */
export const CATEGORIES_TAG = 'categories';

/** Every category in one language (flat, with parentId); empty when the API can't be reached. */
export async function getCategories(locale: Locale): Promise<Category[]> {
  try {
    const { data } = await serverApi({ tags: [CATEGORIES_TAG] }).GET('/api/v1/categories', {
      params: { query: { locale } },
    });
    return data?.data ?? [];
  } catch {
    return [];
  }
}
