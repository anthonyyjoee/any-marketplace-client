import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { CartView } from '@/features/cart';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

type CartPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: CartPageProps): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'cart.page' });
  return pageMetadata({
    href: '/cart',
    locale,
    title: t('title'),
    description: t('description'),
    noindex: true,
  });
}

/** The page is the same for everyone; the cart itself loads in the browser. */
export default async function CartPage({ params }: CartPageProps) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations('cart.page');

  return (
    <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-12">
      <h1 className="text-3xl">{t('title')}</h1>
      <CartView />
    </div>
  );
}
