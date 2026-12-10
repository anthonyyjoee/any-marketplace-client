import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { getAdminAccess } from '@/features/admin-auth';
import { Dashboard } from '@/features/admin-dashboard';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.dashboard');
  return { title: t('metaTitle') };
}

/** The admin home: the overview of sales, orders and stock. */
export default async function AdminHomePage() {
  // The layout already let only admins through.
  const access = await getAdminAccess();
  const name = access.status === 'admin' ? (access.profile.name ?? access.profile.email) : '';
  return <Dashboard name={name ?? ''} />;
}
