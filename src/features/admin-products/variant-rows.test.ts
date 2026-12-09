import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api/api-error';

import { buildProduct, buildVariant } from './products.fixtures';
import {
  hasChanges,
  movedStocks,
  toVariantChanges,
  toVariantTableValues,
  variantTableSchema,
} from './variant-rows';

const variant = buildVariant({ sku: 'KOPI-250', price: 85_000, stock: 12, weightG: 250 });
const product = buildProduct({ variants: [variant] });

function parse(changes: Record<string, string | boolean>, type = product.type) {
  const values = toVariantTableValues(product);
  const [row] = values.variants;
  return variantTableSchema(type, false).parse({ ...values, variants: [{ ...row, ...changes }] })
    .variants;
}

describe('variant rows', () => {
  it('sends nothing but the id when nothing changed, however it was typed', () => {
    const changes = toVariantChanges(
      product,
      parse({ price: '85.000', sku: 'kopi-250' }),
      new Map(),
    );

    expect(changes).toEqual([{ id: variant.id }]);
    expect(hasChanges(changes)).toBe(false);
  });

  it('sends a price with its compare-at price, and stock with the stock the admin saw', () => {
    const rows = parse({ compareAtPrice: '100000', stock: '20', lengthCm: '10' });

    expect(toVariantChanges(product, rows, new Map([[variant.id, 11]]))).toEqual([
      {
        id: variant.id,
        price: 85_000,
        compareAtPrice: 100_000,
        lengthCm: 10,
        stock: 20,
        expectedStock: 11,
      },
    ]);
  });

  it('copies a shared weight and size into every row', () => {
    const two = buildProduct({ variants: [variant, buildVariant({ weightG: 250 })] });
    const values = toVariantTableValues(two);

    expect(values.sameShipping).toBe(true);
    const parsed = variantTableSchema('physical', true).parse({
      ...values,
      shared: { ...values.shared, weightG: '300' },
      variants: values.variants.map((row) => ({ ...row, weightG: '' })),
    });
    expect(parsed.variants.map(({ weightG }) => weightG)).toEqual([300, 300]);
    expect(toVariantTableValues(product).sameShipping).toBe(false);
  });

  it('leaves out stock and shipping for a digital product', () => {
    const ebook = buildProduct({ type: 'digital', digitalDelivery: 'file', variants: [variant] });
    const rows = parse({ stock: '99', weightG: 'x', isActive: false }, 'digital');

    expect(toVariantChanges(ebook, rows, new Map())).toEqual([{ id: variant.id, isActive: false }]);
  });

  it('reads the stock of each variant from a STOCK_CHANGED refusal', () => {
    const refusal = (details: unknown) =>
      new ApiError(409, { error: { code: 'STOCK_CHANGED', message: 'Changed', details } });

    expect(movedStocks(refusal({ variants: [{ id: variant.id, stock: 3 }] }))).toEqual(
      new Map([[variant.id, 3]]),
    );
    expect(movedStocks(refusal({ stock: 3 }))).toBeNull();
    expect(movedStocks(new TypeError('Failed to fetch'))).toBeNull();
  });
});
