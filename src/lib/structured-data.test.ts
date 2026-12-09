import { describe, expect, it } from 'vitest';

import { brand } from '@/config/brand';
import { env } from '@/env';

import { breadcrumbList, organization } from './structured-data';

const site = env.NEXT_PUBLIC_SITE_URL;

describe('breadcrumbList', () => {
  it('numbers the trail and links each item with its localized absolute URL', () => {
    expect(
      breadcrumbList(
        [
          { name: 'Beranda', href: '/' },
          { name: 'Produk', href: '/products' },
        ],
        'id',
      ),
    ).toEqual({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${site}/id` },
        { '@type': 'ListItem', position: 2, name: 'Produk', item: `${site}/id/produk` },
      ],
    });
  });
});

describe('organization', () => {
  it('describes the store from brand.ts', () => {
    expect(organization('en')).toMatchObject({
      '@type': 'Organization',
      name: brand.name,
      description: brand.description.en,
      url: `${site}/en`,
      email: brand.contact.email,
    });
  });
});
