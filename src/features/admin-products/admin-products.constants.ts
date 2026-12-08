import type { ProductListQuery } from './products.api';

export const PRODUCT_STATUSES = ['draft', 'active', 'archived'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];
export const PRODUCT_TYPES = ['physical', 'digital'] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

/** The list's sorts, as the API names them; without one it shows the latest edits first. */
export const PRODUCT_SORTS = [
  'updatedAt:desc',
  'createdAt:desc',
  'createdAt:asc',
  'name:asc',
] as const satisfies readonly NonNullable<ProductListQuery['sort']>[];
export const DEFAULT_PRODUCT_SORT = 'updatedAt:desc';

export const PRODUCTS_PAGE_SIZE = 20;
/** The API refuses longer searches. */
export const SEARCH_MAX_LENGTH = 100;
/** URL keys of the list's filters, next to the shared page, sort and search keys. */
export const STATUS_PARAM = 'status';
export const TYPE_PARAM = 'type';

/** The API's limits: whole rupiah up to Rp 1 billion, and stock up to a million. */
export const MAX_PRICE = 1_000_000_000;
export const MAX_STOCK = 1_000_000;

/** TanStack Query keys: every list under `lists()`, so one write can refresh them all. */
export const productKeys = {
  all: ['admin', 'products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (query: ProductListQuery) => [...productKeys.lists(), query] as const,
  detail: (id: string) => [...productKeys.all, 'detail', id] as const,
};
