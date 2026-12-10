'use client';

import { useLocale, useTranslations } from 'next-intl';

import { FormSection } from '@/features/admin-shell';
import { formatDate, formatRupiah } from '@/lib/format';

import { describeHistory } from '../order-display';
import type { AdminOrder } from '../orders.api';

type OrderTimelineProps = { order: AdminOrder };

/** When the order was placed, and every change since, with who made it. */
export function OrderTimeline({ order }: OrderTimelineProps) {
  const t = useTranslations('admin.orders.detail.timeline');
  const statuses = useTranslations('admin.orders.status');
  const locale = useLocale();

  const describe = (entry: AdminOrder['history'][number]) => {
    const event = describeHistory(entry);
    if (event.kind === 'status') return t('status', { status: statuses(event.to) });
    if (event.kind === 'refund') {
      const method = event.method === 'manual_bank_transfer' ? t('bankTransfer') : t('provider');
      return t('refund', { amount: formatRupiah(event.amount), method });
    }
    if (event.kind === 'downloadReset') {
      const item = order.items.find((candidate) => candidate.id === event.itemId);
      return t('downloadReset', { item: item ? item.name[locale] : '' });
    }
    return event.action;
  };

  return (
    <FormSection title={t('title')}>
      <ol className="flex flex-col gap-3 border-s border-border ps-4 text-sm">
        <li className="flex flex-col">
          <span className="font-medium">{t('placed')}</span>
          <span className="text-muted-foreground">{formatDate(order.createdAt, locale)}</span>
        </li>
        {order.history.map((entry, index) => (
          <li key={`${entry.at}-${index}`} className="flex flex-col">
            <span className="font-medium">{describe(entry)}</span>
            <span className="text-muted-foreground">
              {formatDate(entry.at, locale)} ·{' '}
              {entry.actor ? (entry.actor.name ?? t('admin')) : t('system')}
            </span>
          </li>
        ))}
      </ol>
    </FormSection>
  );
}
