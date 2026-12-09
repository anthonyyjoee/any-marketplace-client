import { ApiError } from '@/lib/api/api-error';

/** What OUT_OF_STOCK reports: how many can be bought, and how many the cart already holds. */
export type StockDetails = { available: number; inCart: number };

/** The stock figures of an OUT_OF_STOCK error, when the API sent them. */
export function stockDetails(error: unknown): StockDetails | undefined {
  if (!(error instanceof ApiError) || error.code !== 'OUT_OF_STOCK') return undefined;
  const details = error.details as Partial<StockDetails> | undefined;
  return typeof details?.available === 'number' && typeof details.inCart === 'number'
    ? { available: details.available, inCart: details.inCart }
    : undefined;
}
