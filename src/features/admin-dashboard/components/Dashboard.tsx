'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { PageHeader } from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';

import { useDashboardStats } from '../hooks/useDashboardStats';
import { LowStockList } from './LowStockList';
import { OrdersByStatus } from './OrdersByStatus';
import { RevenueCards } from './RevenueCards';

type DashboardProps = {
  /** The signed-in admin's name or email. */
  name: string;
};

/** The admin home (ADM-1): revenue, orders by status and stock running low. */
export function Dashboard({ name }: DashboardProps) {
  const t = useTranslations('admin.dashboard');
  const common = useTranslations('admin.form');
  const messages = useTranslations();
  const stats = useDashboardStats();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} description={t('signedInAs', { name })} />
      {stats.error ? (
        <FormAlert className="flex flex-wrap items-center justify-between gap-2">
          {messages(errorMessageKey(stats.error))}
          <Button size="sm" variant="outline" onClick={() => void stats.refetch()}>
            {common('retry')}
          </Button>
        </FormAlert>
      ) : null}
      {stats.data ? (
        <>
          <RevenueCards revenue={stats.data.revenue} />
          <div className="grid gap-6 lg:grid-cols-2">
            <OrdersByStatus counts={stats.data.ordersByStatus} />
            <LowStockList lowStock={stats.data.lowStock} />
          </div>
        </>
      ) : stats.isPending ? (
        <p className="text-muted-foreground">{t('loading')}</p>
      ) : null}
    </div>
  );
}
