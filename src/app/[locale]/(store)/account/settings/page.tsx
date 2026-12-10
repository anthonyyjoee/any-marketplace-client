import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { ProfileSettings } from '@/features/account';
import { requireSignedIn } from '@/features/account/server';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/seo';

type SettingsPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: SettingsPageProps): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'account.settings' });
  return pageMetadata({
    href: '/account/settings',
    locale,
    title: t('title'),
    description: t('description'),
    noindex: true,
  });
}

export default async function SettingsPage({ params }: SettingsPageProps) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  await requireSignedIn('/account/settings', locale);
  const t = await getTranslations('account.settings');

  return (
    <>
      <h1 className="text-3xl">{t('title')}</h1>
      <ProfileSettings />
    </>
  );
}
