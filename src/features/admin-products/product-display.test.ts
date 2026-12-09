import { describe, expect, it } from 'vitest';

import { hasPriceRange, variantLabel } from './product-display';
import { buildListItem, buildProduct, buildVariant } from './products.fixtures';

describe('variantLabel', () => {
  const product = buildProduct({
    options: [
      {
        key: 'size',
        name: { id: 'Ukuran', en: 'Size' },
        splitsStock: true,
        values: [{ key: '500g', label: { id: '500 g', en: '500 g' } }],
      },
      {
        key: 'grind',
        name: { id: 'Gilingan', en: 'Grind' },
        splitsStock: true,
        values: [{ key: 'whole', label: { id: 'Biji utuh', en: 'Whole bean' } }],
      },
    ],
  });

  it('joins the variant’s values in option order', () => {
    const variant = buildVariant({ optionValues: { grind: 'whole', size: '500g' } });

    expect(variantLabel(product, variant)).toBe('500 g / Biji utuh');
  });

  it('gives null for a product without options', () => {
    expect(variantLabel(buildProduct(), buildVariant())).toBeNull();
  });
});

describe('hasPriceRange', () => {
  it('is true only when variants differ in price', () => {
    expect(hasPriceRange(buildListItem({ priceMin: 1, priceMax: 2 }))).toBe(true);
    expect(hasPriceRange(buildListItem({ priceMin: 2, priceMax: 2 }))).toBe(false);
  });
});
