import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { DigitalLibrary } from '@/features/account';
import { pageParam, requireSignedIn } from '@/features/account/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

type LibraryPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

export async function generateMetadata({ params }: LibraryPageProps): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'account.library' });
  return pageMetadata({
    href: '/account/library',
    locale,
    title: t('title'),
    description: t('description'),
    noindex: true,
  });
}

export default async function LibraryPage({ params, searchParams }: LibraryPageProps) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  await requireSignedIn('/account/library', locale);
  const t = await getTranslations('account.library');

  return (
    <>
      <h1 className="text-3xl">{t('title')}</h1>
      <DigitalLibrary page={pageParam((await searchParams).page)} />
    </>
  );
}
