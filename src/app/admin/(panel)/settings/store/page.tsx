import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { StoreSettings } from '@/features/admin-settings';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.storeSettings');
  return { title: t('metaTitle') };
}

export default function AdminStoreSettingsPage() {
  return <StoreSettings />;
}
