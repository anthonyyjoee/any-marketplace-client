import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { AuthCard, ForgotPasswordForm, pageLocale } from '@/features/auth';
import type { AuthPageProps } from '@/features/auth';
import { getPathname, Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: AuthPageProps): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: 'auth.forgotPassword' });
  return pageMetadata({
    href: '/forgot-password',
    locale,
    title: t('metaTitle'),
    description: t('metaDescription'),
    noindex: true,
  });
}

export default async function ForgotPasswordPage({ params }: AuthPageProps) {
  const locale = await pageLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('auth');

  return (
    <AuthCard
      title={t('forgotPassword.title')}
      description={t('forgotPassword.description')}
      footer={
        <Link href="/login" className="text-primary hover:underline">
          {t('forgotPassword.backToLogin')}
        </Link>
      }
    >
      <ForgotPasswordForm resetPath={getPathname({ href: '/reset-password', locale })} />
    </AuthCard>
  );
}
