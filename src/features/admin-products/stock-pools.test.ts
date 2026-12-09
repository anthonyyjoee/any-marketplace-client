import { describe, expect, it } from 'vitest';

import { leadRows, newPoolLeads, poolLeads, savedPoolLeads } from './stock-pools';

describe('poolLeads', () => {
  it('points each row at the first row with its key', () => {
    expect(poolLeads(['a', 'b', 'a', 'c', 'b'])).toEqual([0, 1, 0, 3, 1]);
    expect(savedPoolLeads([{ stockPoolId: 'x' }, { stockPoolId: 'x' }])).toEqual([0, 0]);
  });
});

describe('newPoolLeads', () => {
  const values = (count: number) =>
    Array.from({ length: count }, (_, index) => ({
      key: String(index),
      label: { id: String(index), en: String(index) },
    }));

  it('groups the values of an option that doesn’t split stock', () => {
    // Roast × grind, grind sharing: each roast's grinds share the first grind's stock.
    const options = [
      { values: values(2), splitsStock: true },
      { values: values(3), splitsStock: false },
    ];
    expect(newPoolLeads(options)).toEqual([0, 0, 0, 3, 3, 3]);
  });

  it('keeps every row apart when every option splits stock', () => {
    expect(newPoolLeads([{ values: values(2) }, { values: values(2) }])).toEqual([0, 1, 2, 3]);
  });
});

describe('leadRows', () => {
  it('names each pool of the rows once', () => {
    expect(leadRows([1, 2, 4], [0, 0, 0, 3, 3])).toEqual([0, 3]);
  });
});
