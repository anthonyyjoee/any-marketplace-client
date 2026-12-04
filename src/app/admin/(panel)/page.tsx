import { getTranslations } from 'next-intl/server';

import { getAdminAccess } from '@/features/admin-auth';

/** Admin start page; the dashboard replaces it in a later milestone. */
export default async function AdminHomePage() {
  const t = await getTranslations('admin.home');
  // The layout already let only admins through.
  const access = await getAdminAccess();
  const name = access.status === 'admin' ? (access.profile.name ?? access.profile.email) : null;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-section">
      <h1 className="font-heading text-2xl font-semibold">{t('title')}</h1>
      <p className="text-muted-foreground">{t('signedInAs', { name: name ?? '' })}</p>
    </main>
  );
}
