import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { LEGAL_PAGES } from '@/config/legal';
import type { LegalPageKey } from '@/config/legal';
import type { StoreProfile } from '@/features/store-profile';
import { getStoreProfile } from '@/features/store-profile/server';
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

export type LegalValues = { store: string; email: string; whatsapp: string; address: string };

/**
 * Values the legal text can mention: {store}, {email}, {whatsapp}, {address}. Without a saved
 * number {whatsapp} is `none`, which the text's `select` uses to leave WhatsApp out.
 */
export function legalValues(profile: StoreProfile): LegalValues {
  return {
    store: profile.name,
    email: profile.email,
    whatsapp: profile.whatsapp ? formatPhone(profile.whatsapp) : 'none',
    address: profile.address,
  };
}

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
    description: t('description', legalValues(await getStoreProfile())),
  });
}
