import { describe, expect, it } from 'vitest';

import { contentHref, isExternalHref } from './content-links';

describe('contentHref', () => {
  it('gives a known route its localized path', () => {
    expect(contentHref('/products', 'id')).toBe('/id/produk');
    expect(contentHref('/products', 'en')).toBe('/en/products');
    expect(contentHref('/', 'id')).toBe('/id');
  });

  it('fills in the params of a dynamic route', () => {
    expect(contentHref('/products/kopi-gayo', 'id')).toBe('/id/produk/kopi-gayo');
  });

  it('keeps the query and the hash', () => {
    expect(contentHref('/products?sort=price:asc#list', 'id')).toBe(
      '/id/produk?sort=price:asc#list',
    );
  });

  it('prefixes the language on paths it does not know', () => {
    expect(contentHref('/promo/', 'en')).toBe('/en/promo');
  });

  it('leaves https URLs alone', () => {
    expect(contentHref('https://shopee.co.id/store', 'id')).toBe('https://shopee.co.id/store');
  });
});

describe('isExternalHref', () => {
  it('tells external URLs from site paths', () => {
    expect(isExternalHref('https://example.com')).toBe(true);
    expect(isExternalHref('/id/produk')).toBe(false);
  });
});
