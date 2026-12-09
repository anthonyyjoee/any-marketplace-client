import 'server-only';

import type { Locale } from '@/i18n/routing';
import { serverApi } from '@/lib/api/server';
import type { components } from '@/types/api';

import { PAGE_SIZE } from './listing-query';
import type { ProductSort } from './listing-query';
import type { ProductListItem } from './products.types';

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
