import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { OrderHistory } from '@/features/account';
import { pageParam, requireSignedIn } from '@/features/account/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

type OrdersPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

export async function generateMetadata({ params }: OrdersPageProps): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'account.orders' });
  return pageMetadata({
    href: '/account/orders',
    locale,
    title: t('title'),
    description: t('description'),
    noindex: true,
  });
}

export default async function OrdersPage({ params, searchParams }: OrdersPageProps) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  await requireSignedIn('/account/orders', locale);
  const t = await getTranslations('account.orders');

  return (
    <>
      <h1 className="text-3xl">{t('title')}</h1>
      <OrderHistory page={pageParam((await searchParams).page)} />
    </>
  );
}
