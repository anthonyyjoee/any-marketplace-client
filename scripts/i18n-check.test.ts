import { describe, expect, it } from 'vitest';

import { compareMessages, flatten } from './i18n-check';

describe('flatten', () => {
  it('turns nested messages into dotted keys', () => {
    expect([
      ...flatten({ cart: { title: 'Keranjang', empty: { text: 'Kosong' } } }).keys(),
    ]).toEqual(['cart.title', 'cart.empty.text']);
  });
});

describe('compareMessages', () => {
  it('passes when both languages have the same keys and placeholders', () => {
    const id = { cart: { items: '{count} barang' } };
    const en = { cart: { items: '{count} items' } };

    expect(compareMessages(id, en, 'en.json')).toEqual([]);
  });

  it('reports missing keys, extra keys and placeholder mismatches', () => {
    const id = { a: 'A', b: 'Halo {name}' };
    const en = { b: 'Hello {firstName}', c: 'C' };

    expect(compareMessages(id, en, 'en.json')).toEqual([
      'en.json: missing "a"',
      'en.json: "b" has different placeholders',
      'en.json: extra "c" (not in id.json)',
    ]);
  });
});
