import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { env } from '@/env';
import { AuthCard, GoogleSignIn, LoginForm, pageLocale, safeNextPath } from '@/features/auth';
import type { AuthPageProps } from '@/features/auth';
import { getPathname, Link } from '@/i18n/navigation';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: AuthPageProps): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: 'auth.login' });
  return pageMetadata({
    href: '/login',
    locale,
    title: t('metaTitle'),
    description: t('metaDescription'),
    noindex: true,
  });
}

export default async function LoginPage({ params, searchParams }: AuthPageProps) {
  const locale = await pageLocale(params);
  setRequestLocale(locale);
  const t = await getTranslations('auth');
  const { next, error } = await searchParams;
  const nextPath = safeNextPath(next, getPathname({ href: '/', locale }));

  return (
    <AuthCard
      title={t('login.title')}
      description={t('login.description')}
      footer={
        <>
          <Link href="/forgot-password" className="text-primary hover:underline">
            {t('login.forgotPassword')}
          </Link>
          <p>
            {t('login.noAccount')}{' '}
            <Link href="/register" className="text-primary hover:underline">
              {t('login.registerLink')}
            </Link>
          </p>
        </>
      }
    >
      {env.NEXT_PUBLIC_AUTH_GOOGLE ? <GoogleSignIn next={nextPath} /> : null}
      <LoginForm next={nextPath} initialError={error === 'link' ? 'linkInvalid' : null} />
    </AuthCard>
  );
}
