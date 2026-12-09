import { describe, expect, it } from 'vitest';

import {
  combinationCount,
  optionsFormSchema,
  toOptionsBody,
  toOptionsFormValues,
} from './options-form';
import { buildProduct } from './products.fixtures';

const size = {
  key: 'size',
  name: { id: 'Ukuran', en: 'Size' },
  splitsStock: true,
  values: [
    { key: '250g', label: { id: '250 g', en: '250 g' } },
    { key: '1kg', label: { id: '1 kg', en: '1 kg' } },
  ],
};

describe('toOptionsBody', () => {
  it('keeps existing keys, so renamed values keep their variants', () => {
    const values = toOptionsFormValues(buildProduct({ options: [size] }));
    const renamed = { ...values.options[0], name: { id: 'Berat', en: 'Weight' } };

    expect(toOptionsBody(optionsFormSchema.parse({ options: [renamed] }))).toEqual([
      { ...size, name: { id: 'Berat', en: 'Weight' } },
    ]);
  });

  it('names new options and values after their Indonesian labels', () => {
    const body = toOptionsBody(
      optionsFormSchema.parse({
        options: [
          size,
          {
            key: '',
            name: { id: 'Gilingan', en: 'Grind' },
            splitsStock: true,
            values: [
              { key: '', label: { id: 'Biji Utuh', en: 'Whole bean' } },
              { key: '', label: { id: 'Halus', en: 'Fine' } },
            ],
          },
        ],
      }),
    );

    expect(body[1]).toEqual({
      key: 'gilingan',
      name: { id: 'Gilingan', en: 'Grind' },
      splitsStock: true,
      values: [
        { key: 'biji-utuh', label: { id: 'Biji Utuh', en: 'Whole bean' } },
        { key: 'halus', label: { id: 'Halus', en: 'Fine' } },
      ],
    });
  });
});

describe('optionsFormSchema', () => {
  it('refuses two values with the same name in one option', () => {
    const result = optionsFormSchema.safeParse({
      options: [
        {
          ...size,
          values: [...size.values, { key: '', label: { id: '1 KG', en: 'One kilo' } }],
        },
      ],
    });

    expect(result.error?.issues).toEqual([
      expect.objectContaining({
        path: ['options', 0, 'values', 2, 'label', 'id'],
        message: 'duplicate',
      }),
    ]);
  });
});

describe('combinationCount', () => {
  it('multiplies the number of values of each option', () => {
    expect(combinationCount([])).toBe(1);
    expect(combinationCount([{ values: [1, 2] }, { values: [1, 2, 3] }])).toBe(6);
  });
});
