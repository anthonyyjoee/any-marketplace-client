'use client';

import { useTranslations } from 'next-intl';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatRupiah } from '@/lib/format';

import { REVENUE_PERIODS } from '../admin-dashboard.constants';
import type { DashboardStats } from '../dashboard.api';

type RevenueCardsProps = { revenue: DashboardStats['revenue'] };

/** Revenue for today and the last 7 and 30 days: paid orders less refunds. */
export function RevenueCards({ revenue }: RevenueCardsProps) {
  const t = useTranslations('admin.dashboard.revenue');
  return (
    <section aria-labelledby="revenue-title" className="flex flex-col gap-3">
      <h2 id="revenue-title" className="font-heading text-lg font-semibold">
        {t('title')}
      </h2>
      <ul className="grid gap-4 sm:grid-cols-3">
        {REVENUE_PERIODS.map((period) => {
          const stats = revenue[period];
          return (
            <li key={period}>
              <Card>
                <CardHeader>
                  <CardDescription>{t(`periods.${period}`)}</CardDescription>
                  <CardTitle className="text-2xl">{formatRupiah(stats.revenue)}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-1 text-sm text-muted-foreground">
                  <span>{t('orders', { count: stats.orders })}</span>
                  {stats.refunded > 0 ? (
                    <span>{t('refunded', { amount: formatRupiah(stats.refunded) })}</span>
                  ) : null}
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
