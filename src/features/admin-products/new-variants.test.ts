import { describe, expect, it } from 'vitest';

import { combinationLabels, matchRows, optionCombinations } from './new-variants';
import type { VariantRowValues } from './variant-rows';

const option = (name: string, ...labels: string[]) => ({
  key: '',
  name: { id: name, en: name },
  values: labels.map((label) => ({ key: '', label: { id: label, en: label } })),
});

const row = (sku: string): VariantRowValues => ({
  sku,
  price: '85000',
  compareAtPrice: '',
  stock: '5',
  weightG: '250',
  lengthCm: '',
  widthCm: '',
  heightCm: '',
  isActive: true,
});
const fresh = () => row('');

describe('new variants', () => {
  it('makes every combination, the first option outermost', () => {
    const options = [option('Ukuran', '250 g', '1 kg'), option('Gilingan', 'Biji', 'Bubuk')];

    expect(optionCombinations(options)).toEqual([
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ]);
    expect(combinationLabels(options)).toEqual([
      ['250 g', 'Biji'],
      ['250 g', 'Bubuk'],
      ['1 kg', 'Biji'],
      ['1 kg', 'Bubuk'],
    ]);
    expect(combinationLabels([])).toEqual([]);
  });

  it('keeps the rows of combinations that remain', () => {
    const rows = matchRows(
      [['250 g'], ['500 g'], ['1 kg']],
      [row('A'), row('B'), row('C')],
      [['250 g'], ['1 kg']],
      fresh,
    );

    expect(rows.map(({ sku }) => sku)).toEqual(['A', 'C']);
  });

  it('copies rows into the combinations of a new option, leaving the SKU to the first', () => {
    const rows = matchRows(
      [['250 g'], ['1 kg']],
      [row('A'), row('B')],
      [
        ['250 g', 'Biji'],
        ['250 g', 'Bubuk'],
        ['1 kg', 'Biji'],
        ['1 kg', 'Bubuk'],
        ['2 kg', 'Biji'],
      ],
      fresh,
    );

    expect(rows.map(({ sku }) => sku)).toEqual(['A', '', 'B', '', '']);
    expect(rows[1]?.price).toBe('85000');
  });
});
