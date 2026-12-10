import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { OrderDetail } from '@/features/account';
import { requireSignedIn } from '@/features/account/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

type OrderPageProps = { params: Promise<{ locale: string; number: string }> };

export async function generateMetadata({ params }: OrderPageProps): Promise<Metadata> {
  const { locale, number } = (await params) as { locale: Locale; number: string };
  const t = await getTranslations({ locale, namespace: 'account.order' });
  return pageMetadata({
    href: { pathname: '/account/orders/[number]', params: { number } },
    locale,
    title: t('title', { number }),
    description: t('description'),
    noindex: true,
  });
}

/** One order; the order emails link here. */
export default async function OrderPage({ params }: OrderPageProps) {
  const { locale, number } = (await params) as { locale: Locale; number: string };
  setRequestLocale(locale);
  await requireSignedIn({ pathname: '/account/orders/[number]', params: { number } }, locale);
  const t = await getTranslations('account.orders');

  return (
    <>
      <h1 className="sr-only">{t('title')}</h1>
      <OrderDetail number={decodeURIComponent(number)} />
    </>
  );
}
