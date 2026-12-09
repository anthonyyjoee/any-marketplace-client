import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';

import { RootDocument } from '@/components/layout/RootDocument';
import { WebAnalytics } from '@/components/layout/WebAnalytics';
import { brand } from '@/config/brand';
import { env } from '@/env';
import { routing } from '@/i18n/routing';

type LocaleLayoutProps = { children: ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  return { description: brand.description[locale] };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // Lets pages under this layout render statically.
  setRequestLocale(locale);

  return (
    <RootDocument lang={locale}>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
      <WebAnalytics token={env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN} />
    </RootDocument>
  );
}
