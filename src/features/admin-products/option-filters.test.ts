import { describe, expect, it } from 'vitest';

import { matchingRows, variantPositions } from './option-filters';
import { buildProduct, buildVariant } from './products.fixtures';

describe('option filters', () => {
  it('finds each variant’s values and the rows of the chosen ones', () => {
    const product = buildProduct({
      options: [
        {
          key: 'tipe',
          name: { id: 'Tipe', en: 'Type' },
          splitsStock: true,
          values: [
            { key: 'base', label: { id: 'Base', en: 'Base' } },
            { key: 'pro', label: { id: 'Pro', en: 'Pro' } },
          ],
        },
        {
          key: 'storage',
          name: { id: 'Storage', en: 'Storage' },
          splitsStock: true,
          values: [
            { key: '128gb', label: { id: '128GB', en: '128GB' } },
            { key: '256gb', label: { id: '256GB', en: '256GB' } },
          ],
        },
      ],
      variants: [
        buildVariant({ optionValues: { tipe: 'base', storage: '128gb' } }),
        buildVariant({ optionValues: { tipe: 'pro', storage: '128gb' } }),
        buildVariant({ optionValues: { tipe: 'pro', storage: '256gb' } }),
      ],
    });
    const positions = variantPositions(product);

    expect(positions).toEqual([
      [0, 0],
      [1, 0],
      [1, 1],
    ]);
    expect(matchingRows(positions, [1, null])).toEqual([1, 2]);
    expect(matchingRows(positions, [1, 1])).toEqual([2]);
    expect(matchingRows(positions, [null, null])).toEqual([0, 1, 2]);
    expect(matchingRows(positions, [])).toEqual([0, 1, 2]);
  });
});
