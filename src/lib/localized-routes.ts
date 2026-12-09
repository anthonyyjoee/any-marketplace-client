import { routing } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';

import type { Href } from './seo';

/**
 * Joins the same items listed once per language (`{ id, slug }`) into one route per language for
 * each item, e.g. a product's /id/produk/kopi-gayo and /en/products/gayo-coffee. Items missing
 * from a language use the default language's slug.
 */
export function routesPerLocale(
  lists: Record<Locale, { id: string; slug: string }[]>,
  toHref: (slug: string) => Href,
): Record<Locale, Href>[] {
  const bySlug = Object.fromEntries(
    routing.locales.map((locale) => [
      locale,
      new Map(lists[locale].map((item) => [item.id, item.slug])),
    ]),
  ) as Record<Locale, Map<string, string>>;
  return lists[routing.defaultLocale].map(
    (item) =>
      Object.fromEntries(
        routing.locales.map((locale) => [locale, toHref(bySlug[locale].get(item.id) ?? item.slug)]),
      ) as Record<Locale, Href>,
  );
}
