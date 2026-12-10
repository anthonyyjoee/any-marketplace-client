'use client';

import { useLocale, useTranslations } from 'next-intl';

import { FormSection } from '@/features/admin-shell';
import { formatDate, formatRupiah } from '@/lib/format';

import type { AdminOrder } from '../orders.api';

type OrderPaymentProps = { order: AdminOrder };

/** The latest payment attempt: how, how much and when. */
export function OrderPayment({ order }: OrderPaymentProps) {
  const t = useTranslations('admin.orders.detail.payment');
  const locale = useLocale();
  const { payment } = order;
  return (
    <FormSection title={t('title')}>
      {payment ? (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted-foreground">{t('status')}</dt>
          <dd>{t(`statuses.${payment.status}`)}</dd>
          <dt className="text-muted-foreground">{t('method')}</dt>
          <dd>{payment.method ?? '—'}</dd>
          <dt className="text-muted-foreground">{t('amount')}</dt>
          <dd>{formatRupiah(payment.amount)}</dd>
          {payment.paidAt ? (
            <>
              <dt className="text-muted-foreground">{t('paidAt')}</dt>
              <dd>{formatDate(payment.paidAt, locale)}</dd>
            </>
          ) : null}
          {payment.status === 'pending' && payment.expiresAt ? (
            <>
              <dt className="text-muted-foreground">{t('expiresAt')}</dt>
              <dd>{formatDate(payment.expiresAt, locale)}</dd>
            </>
          ) : null}
        </dl>
      ) : (
        <p className="text-sm text-muted-foreground">{t('none')}</p>
      )}
    </FormSection>
  );
}
