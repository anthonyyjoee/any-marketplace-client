import { describe, expect, it } from 'vitest';

import { safeNextPath } from './redirects';

describe('safeNextPath', () => {
  it('keeps paths on this site', () => {
    expect(safeNextPath('/en/cart?step=2', '/id')).toBe('/en/cart?step=2');
  });

  it.each([null, '', 'https://evil.example', '//evil.example', '/\\evil.example', 'cart'])(
    'falls back for %j',
    (next) => {
      expect(safeNextPath(next, '/id')).toBe('/id');
    },
  );
});
