import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { env } from '@/env';
import { AuthCard, GoogleSignIn, RegisterForm, pageLocale, safeNextPath } from '@/features/auth';
import type { AuthPageProps } from '@/features/auth';
import { getPathname, Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: AuthPageProps): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: 'auth.register' });
  return pageMetadata({
    href: '/register',
    locale,
    title: t('metaTitle'),
    description: t('metaDescription'),
    noindex: true,
  });
}

export default async function RegisterPage({ params, searchParams }: AuthPageProps) {
  const locale = await pageLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('auth');
  const nextPath = safeNextPath((await searchParams).next, getPathname({ href: '/', locale }));

  return (
    <AuthCard
      title={t('register.title')}
      description={t('register.description')}
      footer={
        <p>
          {t('register.hasAccount')}{' '}
          <Link href="/login" className="text-primary hover:underline">
            {t('register.loginLink')}
          </Link>
        </p>
      }
    >
      {env.NEXT_PUBLIC_AUTH_GOOGLE ? <GoogleSignIn next={nextPath} /> : null}
      <RegisterForm next={nextPath} />
    </AuthCard>
  );
}
