'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FormSection } from '@/features/admin-shell';
import { formatDate, formatRupiah } from '@/lib/format';

import type { AdminOrder } from '../orders.api';
import { RefundOrderDialog } from './RefundOrderDialog';

const STATUS_VARIANTS = {
  pending: 'warning',
  succeeded: 'success',
  failed: 'destructive',
} as const;

type OrderRefundsProps = { order: AdminOrder };

/** What has been refunded on the order, and a refund of what is left. */
export function OrderRefunds({ order }: OrderRefundsProps) {
  const t = useTranslations('admin.orders.detail.refunds');
  const locale = useLocale();
  const [isRefunding, setIsRefunding] = useState(false);

  if (order.refunds.length === 0 && !order.canRefund) return null;

  return (
    <FormSection
      title={t('title')}
      description={t('refundable', { amount: formatRupiah(order.refundable) })}
      actions={
        order.canRefund ? (
          <Button variant="outline" onClick={() => setIsRefunding(true)}>
            {t('refund')}
          </Button>
        ) : null
      }
    >
      {order.refunds.length > 0 ? (
        <ul className="flex flex-col divide-y divide-border text-sm">
          {order.refunds.map((refund) => (
            <li key={refund.id} className="flex flex-col gap-1 py-3 first:pt-0">
              <span className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">{formatRupiah(refund.amount)}</span>
                <Badge variant={STATUS_VARIANTS[refund.status]}>
                  {t(`statuses.${refund.status}`)}
                </Badge>
              </span>
              <span>{refund.reason}</span>
              <span className="text-muted-foreground">
                {t(`methods.${refund.method}`)} · {formatDate(refund.createdAt, locale)}
                {refund.createdBy?.name ? ` · ${refund.createdBy.name}` : ''}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{t('none')}</p>
      )}
      {isRefunding ? (
        <RefundOrderDialog order={order} onClose={() => setIsRefunding(false)} />
      ) : null}
    </FormSection>
  );
}
