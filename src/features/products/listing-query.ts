import { z } from 'zod';

/** Products per page: divides evenly into rows of 2, 3 and 4. */
export const PAGE_SIZE = 24;

export const PRODUCT_SORTS = ['createdAt:desc', 'price:asc', 'price:desc'] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];
export const DEFAULT_SORT: ProductSort = 'createdAt:desc';

/** The list's state in the URL: `?q=kopi&category=teh&sort=price:asc&page=2`. */
export type ListingQuery = {
  q?: string;
  /** Category slug in the page's language. */
  category?: string;
  sort: ProductSort;
  page: number;
};

export type ListingSearchParams = Record<string, string | string[] | undefined>;

const first = (value: unknown) => (Array.isArray(value) ? (value[0] as unknown) : value);

const schema = z.object({
  q: z.preprocess(first, z.string().trim().max(100).optional().catch(undefined)),
  category: z.preprocess(first, z.string().trim().max(200).optional().catch(undefined)),
  sort: z.preprocess(first, z.enum(PRODUCT_SORTS).catch(DEFAULT_SORT)),
  page: z.preprocess(first, z.coerce.number().int().min(1).max(10_000).catch(1)),
});

/** Reads the list's state from the URL; anything invalid falls back to the default. */
export function parseListingQuery(searchParams: ListingSearchParams): ListingQuery {
  const parsed = schema.parse(searchParams);
  return {
    sort: parsed.sort,
    page: parsed.page,
    ...(parsed.q && { q: parsed.q }),
    ...(parsed.category && { category: parsed.category }),
  };
}

/** The URL query for a list state, leaving out defaults so URLs stay short. */
export function listingSearch(query: Partial<ListingQuery>): Record<string, string> {
  return {
    ...(query.q && { q: query.q }),
    ...(query.category && { category: query.category }),
    ...(query.sort && query.sort !== DEFAULT_SORT && { sort: query.sort }),
    ...(query.page && query.page > 1 && { page: String(query.page) }),
  };
}
