import { z } from 'zod';

import { optionalWholeNumber, wholeNumber } from '@/features/admin-shell';
import { ApiError } from '@/lib/api/api-error';

import { MAX_PRICE, MAX_STOCK } from './admin-products.constants';
import type { AdminVariant } from './products.api';

const price = wholeNumber(MAX_PRICE);
const compareAtPrice = optionalWholeNumber(MAX_PRICE);

/** Price, compare-at price and (physical products only) stock of one variant. */
export function inventoryFormSchema(hasStock: boolean) {
  return z
    .object({
      price,
      compareAtPrice,
      stock: hasStock ? wholeNumber(MAX_STOCK) : z.string().transform(() => null),
    })
    .refine(
      // A compare-at price is the price before a discount, so it must be above the price.
      (values) => values.compareAtPrice === null || values.compareAtPrice > values.price,
      { message: 'compareAtTooLow', path: ['compareAtPrice'] },
    );
}

export type InventoryFormValues = z.input<ReturnType<typeof inventoryFormSchema>>;
export type InventoryFormOutput = z.output<ReturnType<typeof inventoryFormSchema>>;

export const INVENTORY_FORM_FIELDS = ['price', 'compareAtPrice', 'stock'] as const;

export function toInventoryValues(variant: AdminVariant): InventoryFormValues {
  return {
    price: String(variant.price),
    compareAtPrice: variant.compareAtPrice === null ? '' : String(variant.compareAtPrice),
    stock: String(variant.stock),
  };
}

/**
 * Which of the two writes a submit needs (price and stock have separate, audited endpoints).
 * `expectedStock` is the stock the admin last saw.
 */
export function inventoryChanges(
  variant: AdminVariant,
  values: InventoryFormOutput,
  expectedStock: number,
) {
  return {
    price:
      values.price !== variant.price || values.compareAtPrice !== variant.compareAtPrice
        ? { price: values.price, compareAtPrice: values.compareAtPrice }
        : null,
    stock: values.stock !== null && values.stock !== expectedStock ? values.stock : null,
  };
}

/** The stock a STOCK_CHANGED refusal reports (a sale changed it meanwhile); null for other errors. */
export function changedStock(error: unknown): number | null {
  if (!(error instanceof ApiError) || error.code !== 'STOCK_CHANGED') return null;
  const { details } = error;
  if (typeof details !== 'object' || details === null || !('stock' in details)) return null;
  return typeof details.stock === 'number' ? details.stock : null;
}
