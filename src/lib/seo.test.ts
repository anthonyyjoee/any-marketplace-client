import { describe, expect, it } from 'vitest';

import { pageMetadata } from './seo';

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
