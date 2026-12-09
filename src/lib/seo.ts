import type { Metadata } from 'next';

import { brand } from '@/config/brand';
import { env } from '@/env';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';

export type Href = Parameters<typeof getPathname>[0]['href'];

/** Open Graph locale codes for each site locale. */
const OG_LOCALES: Record<Locale, string> = { id: 'id_ID', en: 'en_US' };

/** An absolute URL on this site, for structured data (search engines need full URLs there). */
export function absoluteUrl(path: string): string {
  return new URL(path, env.NEXT_PUBLIC_SITE_URL).toString();
}

/**
 * A page's route, or one per language when its params differ by language (a product's slug is
 * `kopi-gayo` in Indonesian and `gayo-coffee` in English).
 */
export type PageHref = Href | Record<Locale, Href>;

function isPerLocale(href: PageHref): href is Record<Locale, Href> {
  return typeof href === 'object' && routing.locales.every((locale) => locale in href);
}

/** The route of a page in one language. */
export function hrefFor(href: PageHref, locale: Locale): Href {
  return isPerLocale(href) ? href[locale] : href;
}

/** The localized path of a route, e.g. ('/products', 'id') → /id/produk. */
export function localizedPath(href: Href, locale: Locale): string {
  return getPathname({ href, locale });
}

/**
 * Canonical URL and hreflang alternates (id, en, x-default) for a page; relative URLs resolve
 * against the site URL set in the root layout's metadataBase.
 */
export function localizedAlternates(href: PageHref, locale: Locale): Metadata['alternates'] {
  const path = (target: Locale) => localizedPath(hrefFor(href, target), target);
  const languages: Record<string, string> = {};
  for (const other of routing.locales) languages[other] = path(other);
  languages['x-default'] = path(routing.defaultLocale);
  return { canonical: path(locale), languages };
}

type PageMetadataInput = {
  href: PageHref;
  locale: Locale;
  /** Shown as "<title> | <store>"; pass { absolute } for a title used as it is (home page). */
  title: string | { absolute: string };
  description: string;
  /** Share image; defaults to the brand's Open Graph image. */
  image?: { url: string; alt?: string; width?: number; height?: number };
  /** Open Graph type; "website" unless the page is an article. */
  type?: 'website' | 'article';
  /** Private pages (account, sign-in, admin) are kept out of search results. */
  noindex?: boolean;
};

/**
 * Metadata for a store page: title, description, canonical and hreflang alternates, and the
 * Open Graph and Twitter cards. A page's openGraph replaces the root layout's, so the site name
 * and default image are set again here.
 */
export function pageMetadata({
  href,
  locale,
  title,
  description,
  image,
  type = 'website',
  noindex,
}: PageMetadataInput): Metadata {
  const fullTitle =
    typeof title === 'string' ? brand.seo.titleTemplate.replace('%s', title) : title.absolute;
  const images = [image ?? { url: brand.assets.ogImage, alt: brand.name }];
  return {
    title,
    description,
    alternates: localizedAlternates(href, locale),
    openGraph: {
      type,
      siteName: brand.name,
      title: fullTitle,
      description,
      url: localizedPath(hrefFor(href, locale), locale),
      locale: OG_LOCALES[locale],
      alternateLocale: routing.locales
        .filter((other) => other !== locale)
        .map((other) => OG_LOCALES[other]),
      images,
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images },
    ...(noindex && { robots: { index: false, follow: true } }),
  };
}
