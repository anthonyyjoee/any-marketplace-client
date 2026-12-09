import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { brand } from '@/config/brand';
import { LEGAL_PAGES } from '@/config/legal';
import type { LegalPageKey } from '@/config/legal';
import { routing } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';
import { formatPhone } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';

export type LegalRouteProps = { params: Promise<{ locale: string }> };

/** The page's locale; the [locale] layout already 404s on others, this narrows the type. */
export async function legalLocale(params: LegalRouteProps['params']): Promise<Locale> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return locale;
}

/** Values the legal text can mention: {store}, {email}, {whatsapp}, {address}. */
export const LEGAL_VALUES = {
  store: brand.name,
  email: brand.contact.email,
  whatsapp: formatPhone(brand.contact.whatsapp),
  address: brand.contact.address,
};

export function legalHref(key: LegalPageKey): (typeof LEGAL_PAGES)[number]['href'] {
  const page = LEGAL_PAGES.find((item) => item.key === key);
  if (!page) throw new Error(`Unknown legal page: ${key}`);
  return page.href;
}

export async function legalMetadata(key: LegalPageKey, locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `legal.${key}` });
  return pageMetadata({
    href: legalHref(key),
    locale,
    title: t('title'),
    description: t('description', LEGAL_VALUES),
  });
}
