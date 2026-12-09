import { describe, expect, it } from 'vitest';

import { routesPerLocale } from './localized-routes';

const href = (slug: string) => ({ pathname: '/products/[slug]' as const, params: { slug } });

describe('routesPerLocale', () => {
  it('pairs each item’s slugs across the languages', () => {
    expect(
      routesPerLocale(
        {
          id: [
            { id: 'p1', slug: 'kopi-gayo' },
            { id: 'p2', slug: 'teh-melati' },
          ],
          en: [{ id: 'p1', slug: 'gayo-coffee' }],
        },
        href,
      ),
    ).toEqual([
      { id: href('kopi-gayo'), en: href('gayo-coffee') },
      { id: href('teh-melati'), en: href('teh-melati') },
    ]);
  });
});
