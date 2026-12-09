import { brand } from '@/config/brand';
import type { Brand } from '@/config/brand';
import type { Locale } from '@/i18n/routing';

import { absoluteUrl, localizedPath } from './seo';
import type { Href } from './seo';

/** A schema.org object for JSON-LD; `@context` is added by <JsonLd>. */
export type StructuredData = { '@type': string } & Record<string, unknown>;

export type BreadcrumbItem = { name: string; href: Href };

/** BreadcrumbList for a trail of pages, starting at the home page. */
export function breadcrumbList(items: BreadcrumbItem[], locale: Locale): StructuredData {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(localizedPath(item.href, locale)),
    })),
  };
}

/** The store as an Organization with its contact point and social profiles, for the home page. */
export function organization(locale: Locale): StructuredData {
  return {
    '@type': 'Organization',
    name: brand.name,
    description: brand.description[locale],
    url: absoluteUrl(localizedPath('/', locale)),
    logo: absoluteUrl(brand.assets.icon),
    email: brand.contact.email,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: brand.contact.whatsapp,
      email: brand.contact.email,
      availableLanguage: ['id', 'en'],
    },
    sameAs: Object.values<Brand['social'][keyof Brand['social']]>(brand.social).filter(
      (url): url is string => url !== null,
    ),
  };
}

/** The site itself, so search engines show the store name for it. */
export function website(locale: Locale): StructuredData {
  return {
    '@type': 'WebSite',
    name: brand.name,
    url: absoluteUrl(localizedPath('/', locale)),
    inLanguage: locale,
  };
}
