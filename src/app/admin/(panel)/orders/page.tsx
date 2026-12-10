import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { OrderList } from '@/features/admin-orders';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.orders');
  return { title: t('metaTitle') };
}

export default function AdminOrdersPage() {
  return <OrderList />;
}
