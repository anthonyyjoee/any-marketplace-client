import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { CheckoutView } from '@/features/checkout';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

type CheckoutPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: CheckoutPageProps): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'checkout.page' });
  return pageMetadata({
    href: '/checkout',
    locale,
    title: t('title'),
    description: t('description'),
    noindex: true,
  });
}

/** The page is the same for everyone; the cart and the customer's details load in the browser. */
export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations('checkout.page');

  return (
    <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-12">
      <h1 className="text-3xl">{t('title')}</h1>
      <CheckoutView />
    </div>
  );
}
