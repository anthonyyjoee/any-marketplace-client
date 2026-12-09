import { describe, expect, it } from 'vitest';

import { brand } from '@/config/brand';
import { env } from '@/env';

import { absoluteUrl, pageMetadata } from './seo';

describe('pageMetadata', () => {
  it('sets canonical and hreflang alternates with localized paths', () => {
    const metadata = pageMetadata({
      href: '/login',
      locale: 'id',
      title: 'Masuk',
      description: 'd',
    });
    expect(metadata.alternates).toEqual({
      canonical: '/id/masuk',
      languages: { id: '/id/masuk', en: '/en/login', 'x-default': '/id/masuk' },
    });
    expect(metadata.robots).toBeUndefined();
  });

  it('keeps private pages out of search results', () => {
    const metadata = pageMetadata({
      href: '/login',
      locale: 'en',
      title: 'Sign in',
      description: 'd',
      noindex: true,
    });
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });
});

describe('pageMetadata cards', () => {
  it('fills the Open Graph and Twitter cards with the full title and the brand image', () => {
    const metadata = pageMetadata({
      href: '/products',
      locale: 'id',
      title: 'Produk',
      description: 'Semua produk',
    });
    expect(metadata.openGraph).toMatchObject({
      type: 'website',
      siteName: brand.name,
      title: brand.seo.titleTemplate.replace('%s', 'Produk'),
      description: 'Semua produk',
      url: '/id/produk',
      locale: 'id_ID',
      alternateLocale: ['en_US'],
      images: [{ url: brand.assets.ogImage, alt: brand.name }],
    });
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' });
  });

  it('uses an absolute title and a page image as they are', () => {
    const image = { url: 'https://images.example.com/uploads/abc-1280.webp', alt: 'Kopi' };
    const metadata = pageMetadata({
      href: '/',
      locale: 'en',
      title: { absolute: 'Store home' },
      description: 'd',
      image,
    });
    expect(metadata.title).toEqual({ absolute: 'Store home' });
    expect(metadata.openGraph).toMatchObject({ title: 'Store home', images: [image] });
  });
});

describe('absoluteUrl', () => {
  it('resolves a path against the site URL', () => {
    expect(absoluteUrl('/id/produk')).toBe(`${env.NEXT_PUBLIC_SITE_URL}/id/produk`);
  });
});

describe('pageMetadata with a route per language', () => {
  it('uses each language’s own slug in the alternates', () => {
    const metadata = pageMetadata({
      href: {
        id: { pathname: '/products/[slug]', params: { slug: 'kopi-gayo' } },
        en: { pathname: '/products/[slug]', params: { slug: 'gayo-coffee' } },
      },
      locale: 'en',
      title: 'Gayo coffee',
      description: 'd',
    });
    expect(metadata.alternates).toEqual({
      canonical: '/en/products/gayo-coffee',
      languages: {
        id: '/id/produk/kopi-gayo',
        en: '/en/products/gayo-coffee',
        'x-default': '/id/produk/kopi-gayo',
      },
    });
    expect(metadata.openGraph).toMatchObject({ url: '/en/products/gayo-coffee' });
  });
});
