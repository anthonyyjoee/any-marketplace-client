import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { PackingSlipView } from '@/features/admin-orders';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ number: string }>;
}): Promise<Metadata> {
  const [{ number }, t] = await Promise.all([params, getTranslations('admin.orders.packingSlip')]);
  return { title: t('title', { number: decodeURIComponent(number) }) };
}

export default async function PackingSlipPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  return <PackingSlipView number={decodeURIComponent(number)} />;
}
