'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/api-error';
import { errorMessageKey } from '@/lib/api/error-messages';
import { formatDate, formatRupiah } from '@/lib/format';

import type { OrderStatus } from '../checkout.api';
import { useOrderStatus } from '../hooks/useOrderStatus';

type PaymentStatusProps = { token: string };

/** Paid statuses: the order went through, whatever has happened to it since. */
const PAID = new Set<OrderStatus['status']>([
  'paid',
  'processing',
  'shipped',
  'delivered',
  'completed',
]);

/** Where the order stands after the payment page: paid, still waiting, or expired (CHK-4, CHK-5). */
export function PaymentStatus({ token }: PaymentStatusProps) {
  const t = useTranslations('checkout.complete');
  const messages = useTranslations();
  const locale = useLocale();
  const status = useOrderStatus(token);

  if (status.isPending) {
    return (
      <p role="status" className="py-section text-center text-muted-foreground">
        {t('checking')}
      </p>
    );
  }
  if (status.isError) {
    const isMissing = status.error instanceof ApiError && status.error.code === 'NOT_FOUND';
    return (
      <Outcome title={isMissing ? t('notFound') : messages(errorMessageKey(status.error))}>
        {isMissing ? null : (
          <Button variant="outline" onClick={() => void status.refetch()}>
            {t('retry')}
          </Button>
        )}
      </Outcome>
    );
  }

  const order = status.data;
  const summary = t('order', { number: order.number, total: formatRupiah(order.total) });
  if (PAID.has(order.status)) {
    return (
      <Outcome title={t('paid.title')} summary={summary} body={t('paid.body')}>
        <Button asChild>
          <Link href="/products">{t('continueShopping')}</Link>
        </Button>
      </Outcome>
    );
  }
  if (order.status === 'pending_payment') {
    return (
      <Outcome
        title={t('pending.title')}
        summary={summary}
        body={
          order.expiresAt
            ? t('pending.bodyUntil', { time: formatDate(order.expiresAt, locale) })
            : t('pending.body')
        }
        live
      >
        {order.checkoutUrl ? (
          <Button asChild>
            <a href={order.checkoutUrl}>{t('pending.pay')}</a>
          </Button>
        ) : null}
      </Outcome>
    );
  }
  const outcome = order.status === 'refunded' ? 'refunded' : 'cancelled';
  return (
    <Outcome title={t(`${outcome}.title`)} summary={summary} body={t(`${outcome}.body`)}>
      <Button asChild variant="outline">
        <Link href="/products">{t('continueShopping')}</Link>
      </Button>
    </Outcome>
  );
}

type OutcomeProps = {
  title: string;
  summary?: string;
  body?: string;
  /** Announce changes: the status is still being checked. */
  live?: boolean;
  children?: ReactNode;
};

function Outcome({ title, summary, body, live, children }: OutcomeProps) {
  return (
    <section
      aria-live={live ? 'polite' : undefined}
      className="mx-auto flex max-w-xl flex-col items-center gap-4 py-section text-center"
    >
      <h2 className="text-2xl">{title}</h2>
      {summary ? <p className="font-medium">{summary}</p> : null}
      {body ? <p className="text-muted-foreground">{body}</p> : null}
      {children}
    </section>
  );
}
