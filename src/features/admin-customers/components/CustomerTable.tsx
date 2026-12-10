'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

import { ADMIN_CUSTOMERS } from '@/config/admin';
import { DataTable } from '@/features/admin-shell';
import type { DataTableColumn } from '@/features/admin-shell';
import { formatDate, formatRupiah } from '@/lib/format';

import type { AdminCustomerListItem } from '../customers.api';

type CustomerTableProps = {
  /** Undefined while the first page loads. */
  rows: readonly AdminCustomerListItem[] | undefined;
  sort: string;
  onSortChange: (sort: string) => void;
};

/** One page of customers: who they are and what they have ordered. */
export function CustomerTable({ rows, sort, onSortChange }: CustomerTableProps) {
  const t = useTranslations('admin.customers.table');
  const locale = useLocale();

  const columns: DataTableColumn<AdminCustomerListItem>[] = [
    {
      key: 'customer',
      header: t('customer'),
      cell: (customer) => (
        <div className="flex flex-col gap-1">
          <Link
            href={`${ADMIN_CUSTOMERS}/${customer.id}`}
            className="rounded-sm font-medium outline-ring hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {customer.name ?? customer.email ?? t('unnamed')}
          </Link>
          {customer.name ? (
            <span className="text-xs text-muted-foreground">{customer.email}</span>
          ) : null}
        </div>
      ),
    },
    {
      key: 'orders',
      header: t('orders'),
      align: 'end',
      cell: (customer) => customer.orderCount,
    },
    {
      key: 'spent',
      header: t('spent'),
      align: 'end',
      sorts: ['totalSpent:desc'],
      cell: (customer) => formatRupiah(customer.totalSpent),
    },
    {
      key: 'lastOrder',
      header: t('lastOrder'),
      sorts: ['lastOrderAt:desc'],
      cell: (customer) =>
        customer.lastOrderAt ? (
          <span className="whitespace-nowrap">
            {formatDate(customer.lastOrderAt, locale, { time: false })}
          </span>
        ) : (
          <span className="text-muted-foreground">{t('never')}</span>
        ),
    },
    {
      key: 'joined',
      header: t('joined'),
      sorts: ['createdAt:desc', 'createdAt:asc'],
      cell: (customer) => (
        <span className="whitespace-nowrap">
          {formatDate(customer.createdAt, locale, { time: false })}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      caption={t('caption')}
      columns={columns}
      rows={rows}
      rowKey={(customer) => customer.id}
      sort={sort}
      onSortChange={onSortChange}
      emptyMessage={t('empty')}
    />
  );
}
