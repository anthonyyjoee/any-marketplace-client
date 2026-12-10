import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { CustomerList } from '@/features/admin-customers';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.customers');
  return { title: t('metaTitle') };
}

export default function AdminCustomersPage() {
  return <CustomerList />;
}
