import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { FormAlert } from '@/components/ui/form-alert';
import { ADMIN_HOME, ADMIN_VERIFY } from '@/config/admin';
import { brand } from '@/config/brand';
import { getAdminAccess } from '@/features/admin-auth';
import { AdminLanguageSwitcher } from '@/features/admin-shell';
import { AuthCard, LoginForm } from '@/features/auth';

type AdminLoginPageProps = { searchParams: Promise<{ error?: string }> };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.login');
  return { title: t('metaTitle') };
}

/** Admin sign-in: email and password only (no sign-up, no Google). */
export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const access = await getAdminAccess();
  if (access.status === 'admin') redirect(ADMIN_HOME);
  if (access.status === 'mfa') redirect(ADMIN_VERIFY);

  const t = await getTranslations('admin.login');
  const { error } = await searchParams;
  const notAdmin = access.status === 'forbidden' || error === 'forbidden';

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 px-4 py-section">
      <div className="flex items-center justify-between gap-4">
        <p className="font-heading text-lg font-semibold">{brand.name}</p>
        <AdminLanguageSwitcher />
      </div>
      <AuthCard title={t('title')} description={t('description')}>
        {notAdmin ? <FormAlert>{t('notAdmin')}</FormAlert> : null}
        <LoginForm next={ADMIN_HOME} />
      </AuthCard>
    </main>
  );
}
