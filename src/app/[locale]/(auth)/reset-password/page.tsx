import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { AuthCard, ResetPasswordForm, pageLocale } from '@/features/auth';
import type { AuthPageProps } from '@/features/auth';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: AuthPageProps): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: 'auth.resetPassword' });
  return pageMetadata({
    href: '/reset-password',
    locale,
    title: t('metaTitle'),
    description: t('metaDescription'),
    noindex: true,
  });
}

export default async function ResetPasswordPage({ params }: AuthPageProps) {
  const locale = await pageLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('auth.resetPassword');

  return (
    <AuthCard title={t('title')} description={t('description')}>
      <ResetPasswordForm />
    </AuthCard>
  );
}
