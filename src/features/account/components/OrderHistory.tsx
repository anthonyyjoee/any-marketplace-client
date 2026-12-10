'use client';

import { useLocale, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { formatDate, formatRupiah } from '@/lib/format';

import { useMyOrders } from '../hooks/useMyOrders';
import { OrderStatusBadge } from './OrderStatusBadge';
import { QueryState } from './QueryState';

type OrderHistoryProps = { page: number };

/** The customer's orders, newest first, a page at a time (ACC-2). */
export function OrderHistory({ page }: OrderHistoryProps) {
  const t = useTranslations('account.orders');
  const locale = useLocale();
  const orders = useMyOrders(page);

  if (!orders.data) {
    return (
      <QueryState
        isPending={orders.isPending}
        error={orders.error}
        onRetry={() => void orders.refetch()}
      />
    );
  }
  const { data, meta } = orders.data;
  if (meta.total === 0) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p>{t('empty')}</p>
        <Button asChild>
          <Link href="/products">{t('browse')}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ul className="divide-y divide-border border-y border-border" aria-label={t('listLabel')}>
        {data.map((order) => (
          <li key={order.number} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="flex flex-col gap-1">
              <Link
                href={{ pathname: '/account/orders/[number]', params: { number: order.number } }}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {order.number}
              </Link>
              <span className="text-sm text-muted-foreground">
                {formatDate(order.createdAt, locale, { time: false })} ·{' '}
                {t('items', { name: order.firstItemName, count: order.itemCount })}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <OrderStatusBadge status={order.status} />
              <span className="font-medium">{formatRupiah(order.total)}</span>
            </div>
          </li>
        ))}
      </ul>
      {meta.totalPages > 1 ? (
        <nav aria-label={t('pagination')} className="flex items-center justify-between gap-4">
          <PageLink page={page - 1} isHidden={page <= 1} label={t('previous')} />
          <span className="text-sm text-muted-foreground">
            {t('pageOf', { page, total: meta.totalPages })}
          </span>
          <PageLink page={page + 1} isHidden={page >= meta.totalPages} label={t('next')} />
        </nav>
      ) : null}
    </div>
  );
}

function PageLink({ page, isHidden, label }: { page: number; isHidden: boolean; label: string }) {
  if (isHidden) return <span />;
  return (
    <Button asChild variant="outline" size="sm">
      <Link href={{ pathname: '/account/orders', query: { page: String(page) } }}>{label}</Link>
    </Button>
  );
}
