import { describe, expect, it } from 'vitest';

import { isCurrentSection } from './nav';

describe('isCurrentSection', () => {
  it('marks the home link only on the home page', () => {
    expect(isCurrentSection('/admin', '/admin')).toBe(true);
    expect(isCurrentSection('/admin/products', '/admin')).toBe(false);
  });

  it('marks a section on its page and the pages under it', () => {
    expect(isCurrentSection('/admin/products', '/admin/products')).toBe(true);
    expect(isCurrentSection('/admin/products/42', '/admin/products')).toBe(true);
    expect(isCurrentSection('/admin/products-archive', '/admin/products')).toBe(false);
  });
});
