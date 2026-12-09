import { describe, expect, it } from 'vitest';

import { product } from './products.fixtures';
import {
  findVariant,
  initialSelection,
  priceDifference,
  selectValue,
  valueState,
} from './variant-selection';

// 250g+whole (v1), 250g+ground (v2, sold out), 1kg+whole (v3); no 1kg+ground.
const { options, variants } = product();

describe('initialSelection', () => {
  it('starts on the first variant that can be bought', () => {
    expect(initialSelection(variants)).toEqual({ size: '250g', grind: 'whole' });
    expect(initialSelection([{ ...variants[0]!, soldOut: true }, variants[2]!])).toEqual({
      size: '1kg',
      grind: 'whole',
    });
  });

  it('is empty for a product without options', () => {
    expect(
      initialSelection([
        { id: 'v', optionValues: {}, price: 1, compareAtPrice: null, soldOut: false },
      ]),
    ).toEqual({});
  });
});

describe('findVariant', () => {
  it('finds the variant of a full selection', () => {
    expect(findVariant(options, variants, { size: '1kg', grind: 'whole' })?.id).toBe('v3');
    expect(findVariant(options, variants, { size: '1kg', grind: 'ground' })).toBeUndefined();
    expect(findVariant(options, variants, { size: '1kg' })).toBeUndefined();
  });
});

describe('valueState', () => {
  it('tells buyable, sold out and missing combinations apart', () => {
    const selection = { size: '250g', grind: 'whole' };
    expect(valueState(variants, selection, 'grind', 'ground')).toBe('soldOut');
    expect(valueState(variants, selection, 'size', '1kg')).toBe('available');
    expect(valueState(variants, { size: '1kg', grind: 'whole' }, 'grind', 'ground')).toBe(
      'unavailable',
    );
  });
});

describe('selectValue', () => {
  it('keeps the other choices when the combination exists', () => {
    expect(selectValue(variants, { size: '250g', grind: 'whole' }, 'grind', 'ground')).toEqual({
      size: '250g',
      grind: 'ground',
    });
  });

  it('moves the other choices to a variant that has the value', () => {
    expect(selectValue(variants, { size: '250g', grind: 'ground' }, 'size', '1kg')).toEqual({
      size: '1kg',
      grind: 'whole',
    });
  });
});

describe('priceDifference', () => {
  it('compares the variant a value leads to with the chosen one', () => {
    const chosen = { size: '250g', grind: 'whole' };
    expect(priceDifference(options, variants, chosen, 'size', '1kg')).toBe(215_000);
    expect(priceDifference(options, variants, chosen, 'grind', 'ground')).toBe(0);
    expect(
      priceDifference(options, variants, { size: '1kg', grind: 'whole' }, 'size', '250g'),
    ).toBe(-215_000);
  });

  it('is null until a whole variant is chosen', () => {
    expect(priceDifference(options, variants, { size: '250g' }, 'size', '1kg')).toBeNull();
  });
});
