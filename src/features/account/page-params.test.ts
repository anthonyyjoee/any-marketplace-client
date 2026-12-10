import { describe, expect, it } from 'vitest';

import { pageParam } from './page-params';

describe('pageParam', () => {
  it('reads a positive whole page number', () => {
    expect(pageParam('3')).toBe(3);
  });

  it('falls back to the first page', () => {
    for (const value of [undefined, '', '0', '-2', '1.5', 'abc', ['2', '3']]) {
      expect(pageParam(value)).toBe(1);
    }
  });
});
