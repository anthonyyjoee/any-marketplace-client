import type { Metadata } from 'next';

import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';

type Href = Parameters<typeof getPathname>[0]['href'];

/**
 * Canonical URL and hreflang alternates (id, en, x-default) for a page; relative URLs resolve
 * against the site URL set in the root layout's metadataBase.
 */
export function localizedAlternates(href: Href, locale: Locale): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const other of routing.locales) languages[other] = getPathname({ href, locale: other });
  languages['x-default'] = getPathname({ href, locale: routing.defaultLocale });
  return { canonical: getPathname({ href, locale }), languages };
}

type PageMetadataInput = {
  href: Href;
  locale: Locale;
  title: string;
  description: string;
  /** Private pages (account, sign-in, admin) are kept out of search results. */
  noindex?: boolean;
};

export function pageMetadata({
  href,
  locale,
  title,
  description,
  noindex,
}: PageMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: localizedAlternates(href, locale),
    ...(noindex && { robots: { index: false, follow: true } }),
  };
}
