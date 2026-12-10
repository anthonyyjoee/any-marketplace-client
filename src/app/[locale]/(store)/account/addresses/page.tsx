import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { AddressBook } from '@/features/account';
import { requireSignedIn } from '@/features/account/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

type AddressesPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: AddressesPageProps): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'account.addresses' });
  return pageMetadata({
    href: '/account/addresses',
    locale,
    title: t('title'),
    description: t('description'),
    noindex: true,
  });
}

export default async function AddressesPage({ params }: AddressesPageProps) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  await requireSignedIn('/account/addresses', locale);
  const t = await getTranslations('account.addresses');

  return (
    <>
      <h1 className="text-3xl">{t('title')}</h1>
      <AddressBook />
    </>
  );
}
