import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { TwoFactorSettings } from '@/features/admin-security';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.security');
  return { title: t('metaTitle') };
}

export default function AdminSecurityPage() {
  return <TwoFactorSettings />;
}
