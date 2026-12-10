import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { OrderDetail } from '@/features/admin-orders';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ number: string }>;
}): Promise<Metadata> {
  const [{ number }, t] = await Promise.all([params, getTranslations('admin.orders.detail')]);
  return { title: t('title', { number: decodeURIComponent(number) }) };
}

export default async function AdminOrderPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  return <OrderDetail number={decodeURIComponent(number)} />;
}
