import type { MetadataRoute } from 'next';

import { categoryHref } from '@/features/categories';
import { getCategories } from '@/features/categories/server';
import { listProductSlugs } from '@/features/products/server';
import type { Locale } from '@/i18n/routing';
import { routing } from '@/i18n/routing';
import { routesPerLocale } from '@/lib/localized-routes';
import type { Href } from '@/lib/seo';
import { PUBLIC_PAGES, sitemapEntries } from '@/lib/sitemap';

// Refreshed when the API revalidates products or categories; the hourly refresh only heals a
// sitemap built while the API was unreachable.
export const revalidate = 3600;

async function perLocale<T>(load: (locale: Locale) => Promise<T>): Promise<Record<Locale, T>> {
  const entries = await Promise.all(
    routing.locales.map(async (locale) => [locale, await load(locale)] as const),
  );
  return Object.fromEntries(entries) as Record<Locale, T>;
}

const productHref = (slug: string): Href => ({ pathname: '/products/[slug]', params: { slug } });

/** /sitemap.xml: the fixed public pages, every category and every product, in both languages. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([
    perLocale(getCategories),
    perLocale(listProductSlugs),
  ]);
  return sitemapEntries([
    ...PUBLIC_PAGES,
    ...routesPerLocale(categories, categoryHref),
    ...routesPerLocale(products, productHref),
  ]);
}
