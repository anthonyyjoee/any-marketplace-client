import 'server-only';

import type { ProductListItem } from '@/features/products';
import type { Locale } from '@/i18n/routing';
import { serverApi } from '@/lib/api/server';
import type { components } from '@/types/api';

export type LandingContent = components['schemas']['LandingContent'];

/** Cache tags the API revalidates when the landing content or any product changes. */
export const LANDING_TAGS = { content: 'content:landing', products: 'products' } as const;

/**
 * The landing page sections in one language, or null when the admin hasn't saved them yet or the
 * API can't be reached; the page then shows a fallback hero instead of failing.
 */
export async function getLandingContent(locale: Locale): Promise<LandingContent | null> {
  try {
    const { data } = await serverApi({ tags: [LANDING_TAGS.content] }).GET(
      '/api/v1/content/{key}',
      { params: { path: { key: 'landing' }, query: { locale } } },
    );
    return data?.data ?? null;
  } catch {
    return null;
  }
}

/**
 * The featured products in the admin's order. Products no longer on sale are left out by the API;
 * on an error the section is simply hidden.
 */
export async function getFeaturedProducts(
  ids: string[],
  locale: Locale,
): Promise<ProductListItem[]> {
  if (ids.length === 0) return [];
  try {
    const { data } = await serverApi({ tags: [LANDING_TAGS.products] }).GET('/api/v1/products', {
      params: { query: { ids: ids.join(','), pageSize: ids.length, locale } },
    });
    const byId = new Map(data?.data.map((product) => [product.id, product]));
    return ids.flatMap((id) => byId.get(id) ?? []);
  } catch {
    return [];
  }
}
