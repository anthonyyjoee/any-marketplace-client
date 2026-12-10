import type { CustomerListQuery } from './customers.api';

/** The list's sorts, as the API names them; without one it shows the newest sign-ups first. */
export const CUSTOMER_SORTS = [
  'createdAt:desc',
  'createdAt:asc',
  'totalSpent:desc',
  'lastOrderAt:desc',
] as const satisfies readonly NonNullable<CustomerListQuery['sort']>[];
export const DEFAULT_CUSTOMER_SORT = 'createdAt:desc';

export const CUSTOMERS_PAGE_SIZE = 20;
/** The API refuses longer searches. */
export const SEARCH_MAX_LENGTH = 100;

/** TanStack Query keys. */
export const customerKeys = {
  all: ['admin', 'customers'] as const,
  list: (query: CustomerListQuery) => [...customerKeys.all, 'list', query] as const,
  detail: (id: string) => [...customerKeys.all, 'detail', id] as const,
};
