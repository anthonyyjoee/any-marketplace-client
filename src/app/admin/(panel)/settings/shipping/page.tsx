import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { ShippingSettings } from '@/features/admin-settings';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.shippingSettings');
  return { title: t('metaTitle') };
}

export default function AdminShippingSettingsPage() {
  return <ShippingSettings />;
}
