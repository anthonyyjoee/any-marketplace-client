import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api/api-error';

import {
  changedStock,
  inventoryChanges,
  inventoryFormSchema,
  toInventoryValues,
} from './inventory-form';
import { buildVariant } from './products.fixtures';

const variant = buildVariant({ price: 150_000, compareAtPrice: 180_000, stock: 12 });

describe('inventoryFormSchema', () => {
  it('needs a compare-at price above the price', () => {
    const result = inventoryFormSchema(true).safeParse({
      price: '150000',
      compareAtPrice: '150000',
      stock: '1',
    });

    expect(result.error?.issues).toEqual([
      expect.objectContaining({ path: ['compareAtPrice'], message: 'compareAtTooLow' }),
    ]);
  });

  it('ignores stock for digital products', () => {
    const values = inventoryFormSchema(false).parse({
      price: '50000',
      compareAtPrice: '',
      stock: '',
    });

    expect(values).toEqual({ price: 50_000, compareAtPrice: null, stock: null });
  });
});

describe('inventoryChanges', () => {
  const values = inventoryFormSchema(true).parse(toInventoryValues(variant));

  it('sends nothing when nothing changed', () => {
    expect(inventoryChanges(variant, values, 12)).toEqual({ price: null, stock: null });
  });

  it('sends the price and compare-at price together', () => {
    expect(inventoryChanges(variant, { ...values, compareAtPrice: null }, 12)).toEqual({
      price: { price: 150_000, compareAtPrice: null },
      stock: null,
    });
  });

  it('compares stock with what the admin last saw', () => {
    expect(inventoryChanges(variant, values, 10).stock).toBe(12);
    expect(inventoryChanges(variant, { ...values, stock: 10 }, 10).stock).toBeNull();
  });
});

describe('changedStock', () => {
  it('reads the current stock from a STOCK_CHANGED refusal', () => {
    const error = new ApiError(409, {
      error: { code: 'STOCK_CHANGED', message: 'Changed', details: { stock: 7 } },
    });

    expect(changedStock(error)).toBe(7);
  });

  it('gives null for any other error', () => {
    const otherCode = new ApiError(404, { error: { code: 'NOT_FOUND', message: 'Gone' } });
    const noDetails = new ApiError(409, { error: { code: 'STOCK_CHANGED', message: 'Changed' } });

    expect(changedStock(otherCode)).toBeNull();
    expect(changedStock(noDetails)).toBeNull();
    expect(changedStock(new TypeError('offline'))).toBeNull();
  });
});
