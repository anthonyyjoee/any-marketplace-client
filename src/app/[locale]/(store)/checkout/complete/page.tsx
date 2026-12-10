import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Button } from '@/components/ui/button';
import { PaymentStatus } from '@/features/checkout';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

type CheckoutCompletePageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string | string[] }>;
};

export async function generateMetadata({ params }: CheckoutCompletePageProps): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'checkout.complete' });
  return pageMetadata({
    href: '/checkout/complete',
    locale,
    title: t('title'),
    description: t('description'),
    noindex: true,
  });
}

/** Where the payment page sends the customer back to; `token` comes from checkout. */
export default async function CheckoutCompletePage({
  params,
  searchParams,
}: CheckoutCompletePageProps) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations('checkout.complete');
  const { token } = await searchParams;

  return (
    <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-12">
      <h1 className="sr-only">{t('title')}</h1>
      {typeof token === 'string' && token ? (
        <PaymentStatus token={token} />
      ) : (
        <div className="flex flex-col items-center gap-4 py-section text-center">
          <p className="text-lg">{t('missing')}</p>
          <Button asChild variant="outline">
            <Link href="/">{t('home')}</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
