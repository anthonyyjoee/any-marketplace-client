import { describe, expect, it } from 'vitest';

import { env } from '@/env';

import { sitemapEntries } from './sitemap';

const site = env.NEXT_PUBLIC_SITE_URL;

describe('sitemapEntries', () => {
  it('lists each page once per language with its alternates', () => {
    const languages = { id: `${site}/id/produk`, en: `${site}/en/products` };
    expect(sitemapEntries(['/products'])).toEqual([
      { url: `${site}/id/produk`, alternates: { languages } },
      { url: `${site}/en/products`, alternates: { languages } },
    ]);
  });

  it('adds the last modified date when given', () => {
    const date = new Date('2026-12-01T00:00:00Z');
    expect(sitemapEntries(['/'], date)[0]).toMatchObject({ lastModified: date });
  });
});
