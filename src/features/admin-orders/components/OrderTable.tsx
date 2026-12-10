'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { ADMIN_ORDERS } from '@/config/admin';
import { DataTable } from '@/features/admin-shell';
import type { DataTableColumn, RowSelection } from '@/features/admin-shell';
import { formatDate, formatRupiah } from '@/lib/format';

import type { AdminOrderListItem } from '../orders.api';
import { OrderStatusBadge } from './OrderStatusBadge';

type OrderTableProps = {
  /** Undefined while the first page loads. */
  rows: readonly AdminOrderListItem[] | undefined;
  sort: string;
  onSortChange: (sort: string) => void;
  selection?: RowSelection<AdminOrderListItem>;
};

/** One page of orders: who placed them, what they hold and where they stand. */
export function OrderTable({ rows, sort, onSortChange, selection }: OrderTableProps) {
  const t = useTranslations('admin.orders');
  const locale = useLocale();

  const columns: DataTableColumn<AdminOrderListItem>[] = [
    {
      key: 'order',
      header: t('table.order'),
      cell: (order) => (
        <div className="flex flex-col items-start gap-1">
          <Link
            href={`${ADMIN_ORDERS}/${order.number}`}
            className="rounded-sm font-medium outline-ring hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {order.number}
          </Link>
          <OrderStatusBadge status={order.status} />
        </div>
      ),
    },
    {
      key: 'customer',
      header: t('table.customer'),
      cell: (order) => (
        <div className="flex flex-col gap-1">
          <span className="flex flex-wrap items-center gap-2">
            {order.customer.name}
            {order.customer.isGuest ? <Badge variant="outline">{t('table.guest')}</Badge> : null}
          </span>
          <span className="text-xs text-muted-foreground">{order.customer.email}</span>
        </div>
      ),
    },
    {
      key: 'contents',
      header: t('table.contents'),
      cell: (order) => (
        <div className="flex flex-col gap-1">
          <span>{t(`contents.${order.contents}`)}</span>
          <span className="text-xs text-muted-foreground">
            {t('table.items', { count: order.itemCount })}
          </span>
        </div>
      ),
    },
    {
      key: 'total',
      header: t('table.total'),
      align: 'end',
      sorts: ['total:desc', 'total:asc'],
      cell: (order) => formatRupiah(order.total),
    },
    {
      key: 'placed',
      header: t('table.placed'),
      sorts: ['createdAt:desc', 'createdAt:asc'],
      cell: (order) => (
        <span className="whitespace-nowrap">{formatDate(order.createdAt, locale)}</span>
      ),
    },
  ];

  return (
    <DataTable
      caption={t('table.caption')}
      columns={columns}
      rows={rows}
      rowKey={(order) => order.number}
      sort={sort}
      onSortChange={onSortChange}
      emptyMessage={t('table.empty')}
      selection={selection}
    />
  );
}
