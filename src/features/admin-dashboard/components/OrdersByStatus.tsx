'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { ADMIN_ORDERS } from '@/config/admin';
import { FormSection } from '@/features/admin-shell';

import type { DashboardStats } from '../dashboard.api';

type OrdersByStatusProps = { counts: DashboardStats['ordersByStatus'] };

/** How many orders are in each status now, each linking to those orders. */
export function OrdersByStatus({ counts }: OrdersByStatusProps) {
  const t = useTranslations('admin.dashboard.orders');
  const statuses = useTranslations('admin.orders.status');
  const entries = Object.entries(counts) as [keyof typeof counts, number][];
  return (
    <FormSection title={t('title')}>
      <ul className="flex flex-col divide-y divide-border text-sm">
        {entries.map(([status, count]) => (
          <li key={status} className="flex items-center justify-between gap-4 py-2 first:pt-0">
            <Link
              href={`${ADMIN_ORDERS}?status=${status}`}
              className="rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {statuses(status)}
            </Link>
            <span className={count > 0 ? 'font-semibold' : 'text-muted-foreground'}>{count}</span>
          </li>
        ))}
      </ul>
    </FormSection>
  );
}
