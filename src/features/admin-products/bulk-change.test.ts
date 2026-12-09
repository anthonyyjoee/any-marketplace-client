import { describe, expect, it } from 'vitest';

import { changeableFields, changedValue, isValidInput } from './bulk-change';
import type { Change } from './bulk-change';

const set: Change = { mode: 'set', unit: 'amount' };
const add: Change = { mode: 'increase', unit: 'amount' };
const subtract: Change = { mode: 'decrease', unit: 'amount' };
const percentUp: Change = { mode: 'increase', unit: 'percent' };
const percentDown: Change = { mode: 'decrease', unit: 'percent' };

describe('changeableFields', () => {
  const fields = ['sku', 'price', 'compareAtPrice', 'stock', 'weightG'] as const;

  it('sets every column, adds to the numbers and takes a percentage of prices only', () => {
    expect(changeableFields(fields, set)).toEqual(fields);
    expect(changeableFields(fields, add)).toEqual(['price', 'compareAtPrice', 'stock', 'weightG']);
    expect(changeableFields(fields, percentDown)).toEqual(['price', 'compareAtPrice']);
  });
});

describe('isValidInput', () => {
  it('takes any text to set, and a number to change by', () => {
    expect(isValidInput('KOPI-1', set)).toBe(true);
    expect(isValidInput(' ', set)).toBe(false);
    expect(isValidInput('10.000', add)).toBe(true);
    expect(isValidInput('-5', add)).toBe(false);
    expect(isValidInput('12,5', percentUp)).toBe(true);
    expect(isValidInput('ten', percentUp)).toBe(false);
  });
});

describe('changedValue', () => {
  it('sets the typed text', () => {
    expect(changedValue('85000', ' 90000 ', 'price', set)).toBe('90000');
  });

  it('adds and takes an amount, never below 0', () => {
    expect(changedValue('85000', '10.000', 'price', add)).toBe('95000');
    expect(changedValue('12', '5', 'stock', subtract)).toBe('7');
    expect(changedValue('3', '5', 'stock', subtract)).toBe('0');
  });

  it('changes prices by a percentage, rounded to Rp 100', () => {
    expect(changedValue('85.000', '10', 'price', percentDown)).toBe('76500');
    expect(changedValue('85000', '12,5', 'compareAtPrice', percentUp)).toBe('95600');
    expect(changedValue('85000', '150', 'price', percentDown)).toBe('0');
  });

  it('leaves an empty or mistyped cell as it is', () => {
    expect(changedValue('', '10', 'compareAtPrice', percentUp)).toBeNull();
    expect(changedValue('abc', '5', 'stock', add)).toBeNull();
  });
});
