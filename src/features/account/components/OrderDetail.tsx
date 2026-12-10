'use client';

import { useLocale, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/api-error';
import { errorMessageKey } from '@/lib/api/error-messages';
import { formatDate } from '@/lib/format';

import type { CustomerOrder } from '../account.types';
import { useDownloadInvoice, useMyOrder } from '../hooks/useMyOrders';
import { OrderLines } from './OrderLines';
import { OrderShipping } from './OrderShipping';
import { OrderStatusBadge } from './OrderStatusBadge';
import { QueryState } from './QueryState';

/** Dates worth showing, in the order they happen. */
const MILESTONES = ['paidAt', 'shippedAt', 'completedAt', 'cancelledAt'] as const;

/** One of the customer's orders (ACC-2); the order emails link here. */
export function OrderDetail({ number }: { number: string }) {
  const t = useTranslations('account.order');
  const messages = useTranslations();
  const locale = useLocale();
  const order = useMyOrder(number);
  const invoice = useDownloadInvoice();

  if (order.error instanceof ApiError && order.error.code === 'NOT_FOUND') {
    return (
      <div className="flex flex-col items-start gap-4">
        <p>{t('notFound')}</p>
        <Button asChild variant="outline">
          <Link href="/account/orders">{t('back')}</Link>
        </Button>
      </div>
    );
  }
  if (!order.data) {
    return (
      <QueryState
        isPending={order.isPending}
        error={order.error}
        onRetry={() => void order.refetch()}
      />
    );
  }

  const data: CustomerOrder = order.data;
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
        <div className="flex flex-col items-start gap-2 rounded-lg border border-border p-4">
          <p className="text-sm">
            {data.payment.expiresAt
              ? t('payBefore', { time: formatDate(data.payment.expiresAt, locale) })
              : t('unpaid')}
          </p>
          <Button asChild>
            <a href={data.payment.checkoutUrl}>{t('pay')}</a>
          </Button>
        </div>
      ) : null}
      <OrderLines order={data} />
      {data.shipping ? <OrderShipping shipping={data.shipping} /> : null}
      {data.invoiceAvailable ? (
        <div className="flex flex-col items-start gap-2">
          {invoice.isError ? (
            <FormAlert>{messages(errorMessageKey(invoice.error))}</FormAlert>
          ) : null}
          <Button
            variant="outline"
            disabled={invoice.isPending}
            onClick={() => invoice.mutate(data.number)}
          >
            {invoice.isPending ? t('invoiceDownloading') : t('invoice')}
          </Button>
        </div>
      ) : null}
      <Link href="/account/orders" className="text-sm text-primary underline underline-offset-4">
        {t('back')}
      </Link>
    </article>
  );
}
