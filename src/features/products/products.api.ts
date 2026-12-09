import 'server-only';

import type { Locale } from '@/i18n/routing';
import { serverApi } from '@/lib/api/server';
import type { components } from '@/types/api';

import { PAGE_SIZE } from './listing-query';
import type { ProductSort } from './listing-query';
import type { Product, ProductListItem } from './products.types';

/** Cache tag the API revalidates whenever any product changes. */
export const PRODUCTS_TAG = 'products';

export type ProductPage = { items: ProductListItem[]; meta: components['schemas']['PageMeta'] };

type ListProductsInput = {
  locale: Locale;
  q?: string;
  categoryId?: string;
  sort: ProductSort;
  page: number;
};

/** A page of products on sale; null when the API can't be reached (the page shows an error). */
export async function listProducts({
  locale,
  ...query
}: ListProductsInput): Promise<ProductPage | null> {
  try {
    const { data } = await serverApi({ tags: [PRODUCTS_TAG] }).GET('/api/v1/products', {
      params: { query: { ...query, pageSize: PAGE_SIZE, locale } },
    });
    return data ? { items: data.data, meta: data.meta } : null;
  } catch {
    return null;
  }
}

/**
 * A product on sale by its slug in either language, or null when there is none. Throws when the
 * API can't be reached, so a cached page is kept instead of being replaced by a "not found".
 */
export async function getProduct(slug: string, locale: Locale): Promise<Product | null> {
  const { data, error, response } = await serverApi({ tags: [PRODUCTS_TAG] }).GET(
    '/api/v1/products/{slug}',
    { params: { path: { slug }, query: { locale } } },
  );
  if (data) return data.data;
  if (response.status === 404 || response.status === 400) return null;
  throw new Error(`Product request failed: ${error?.error.code ?? response.status}`);
}

/** The API's largest page, for reading every product in few requests. */
const SITEMAP_PAGE_SIZE = 100;

/**
 * Every product on sale as id and slug in one language, for the sitemap; empty when the API
 * can't be reached.
 */
export async function listProductSlugs(locale: Locale): Promise<{ id: string; slug: string }[]> {
  const slugs: { id: string; slug: string }[] = [];
  try {
    for (let page = 1, totalPages = 1; page <= totalPages; page++) {
      const { data } = await serverApi({ tags: [PRODUCTS_TAG] }).GET('/api/v1/products', {
        params: { query: { page, pageSize: SITEMAP_PAGE_SIZE, locale } },
      });
      if (!data) return [];
      slugs.push(...data.data.map(({ id, slug }) => ({ id, slug })));
      totalPages = data.meta.totalPages;
    }
    return slugs;
  } catch {
    return [];
  }
}
