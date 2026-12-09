import type { MetadataRoute } from 'next';

import { LEGAL_PAGES } from '@/config/legal';
import { routing } from '@/i18n/routing';

import { absoluteUrl, hrefFor, localizedPath } from './seo';
import type { Href, PageHref } from './seo';

/**
 * Public pages with a fixed path, listed in the sitemap. Private pages (account, cart, checkout,
 * sign-in, admin) stay out and set `noindex` instead.
 */
export const PUBLIC_PAGES: Href[] = ['/', '/products', ...LEGAL_PAGES.map((page) => page.href)];

/**
 * One sitemap entry per page and language, each listing the page's other languages so search
 * engines connect them (the sitemap form of hreflang). A page whose slug differs by language
 * gives one route per language.
 */
export function sitemapEntries(pages: PageHref[], lastModified?: Date): MetadataRoute.Sitemap {
  return pages.flatMap((href) => {
    const url = (locale: (typeof routing.locales)[number]) =>
      absoluteUrl(localizedPath(hrefFor(href, locale), locale));
    const languages = Object.fromEntries(routing.locales.map((locale) => [locale, url(locale)]));
    return routing.locales.map((locale) => ({
      url: url(locale),
      ...(lastModified && { lastModified }),
      alternates: { languages },
    }));
  });
}
