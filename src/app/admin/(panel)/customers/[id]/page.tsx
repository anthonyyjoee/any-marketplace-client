import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { CustomerDetail } from '@/features/admin-customers';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.customers.detail');
  return { title: t('metaTitle') };
}

export default async function AdminCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerDetail id={id} />;
}
