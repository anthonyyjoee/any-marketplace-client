import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { GuestOrderLookup } from '@/features/account';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

type OrderLookupPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ number?: string | string[] }>;
};

export async function generateMetadata({ params }: OrderLookupPageProps): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'orderLookup' });
  return pageMetadata({
    href: '/orders/lookup',
    locale,
    title: t('title'),
    description: t('description'),
    noindex: true,
  });
}

/** Where guest order emails link, with the order number in `?number=`. */
export default async function OrderLookupPage({ params, searchParams }: OrderLookupPageProps) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations('orderLookup');
  const { number } = await searchParams;

  return (
    <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-12">
      <h1 className="text-3xl">{t('title')}</h1>
      <GuestOrderLookup number={typeof number === 'string' ? number : ''} />
    </div>
  );
}
