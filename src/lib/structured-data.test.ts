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
  const profile = {
    name: 'Toko Kopi',
    email: 'halo@toko.example',
    whatsapp: '+6281234567890',
    address: 'Bandung',
    social: {
      instagram: 'https://instagram.com/toko',
      tiktok: null,
      facebook: null,
      youtube: null,
    },
  };

  it('describes the store with the contact details and profiles the admin saved', () => {
    expect(organization('en', profile)).toMatchObject({
      '@type': 'Organization',
      name: 'Toko Kopi',
      description: brand.description.en,
      url: `${site}/en`,
      email: 'halo@toko.example',
      contactPoint: { telephone: '+6281234567890', email: 'halo@toko.example' },
      sameAs: ['https://instagram.com/toko'],
    });
  });

  it('gives no telephone when the store has no WhatsApp number', () => {
    const data = organization('en', { ...profile, whatsapp: null });

    expect(data.contactPoint).not.toHaveProperty('telephone');
  });
});
