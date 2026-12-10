import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { formatDate } from '@/lib/format';

import type { CustomerOrder } from '../account.types';
import { OrderLines } from './OrderLines';
import { OrderShipping } from './OrderShipping';
import { OrderStatusBadge } from './OrderStatusBadge';
import { PaymentDue } from './PaymentDue';

/** Dates worth showing, in the order they happen. */
const MILESTONES = ['paidAt', 'shippedAt', 'completedAt', 'cancelledAt'] as const;

type OrderViewProps = { order: CustomerOrder; children?: ReactNode };

/** An order as its customer sees it: status, dates, payment, items and shipping. */
export function OrderView({ order: data, children }: OrderViewProps) {
  const t = useTranslations('account.order');
  const locale = useLocale();
  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl">{t('title', { number: data.number })}</h2>
          <p className="text-sm text-muted-foreground">
            {t('placedAt', { date: formatDate(data.createdAt, locale) })}
          </p>
        </div>
        <OrderStatusBadge status={data.status} />
      </header>
      <ul className="flex flex-col gap-1 text-sm">
        {MILESTONES.map((key) => {
          const date = data[key];
          return date ? (
            <li key={key}>{t(`milestones.${key}`, { date: formatDate(date, locale) })}</li>
          ) : null;
        })}
      </ul>
      {data.status === 'pending_payment' && data.payment?.checkoutUrl ? (
        <PaymentDue checkoutUrl={data.payment.checkoutUrl} expiresAt={data.payment.expiresAt} />
      ) : null}
      <OrderLines order={data} />
      {data.shipping ? <OrderShipping shipping={data.shipping} /> : null}
      {children}
    </article>
  );
}
