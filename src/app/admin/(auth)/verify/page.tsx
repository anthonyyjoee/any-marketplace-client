import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { ADMIN_HOME, ADMIN_LOGIN } from '@/config/admin';
import { brand } from '@/config/brand';
import { getAdminAccess } from '@/features/admin-auth';
import { TwoFactorChallenge } from '@/features/admin-security';
import { AdminLanguageSwitcher, SignOutButton } from '@/features/admin-shell';
import { AuthCard } from '@/features/auth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.security.verify');
  return { title: t('metaTitle') };
}

/** After the password, for admins with an authenticator app: the code it shows. */
export default async function AdminVerifyPage() {
  const access = await getAdminAccess();
  if (access.status === 'admin') redirect(ADMIN_HOME);
  if (access.status === 'guest') redirect(ADMIN_LOGIN);
  if (access.status === 'forbidden') redirect(`${ADMIN_LOGIN}?error=forbidden`);

  const t = await getTranslations('admin.security.verify');
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 px-4 py-section">
      <div className="flex items-center justify-between gap-4">
        <p className="font-heading text-lg font-semibold">{brand.name}</p>
        <AdminLanguageSwitcher />
      </div>
      <AuthCard title={t('title')} description={t('description')} footer={<SignOutButton />}>
        <TwoFactorChallenge />
      </AuthCard>
    </main>
  );
}
