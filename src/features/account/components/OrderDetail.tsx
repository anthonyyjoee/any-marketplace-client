'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/api-error';
import { errorMessageKey } from '@/lib/api/error-messages';

import type { CustomerOrder } from '../account.types';
import { useDownloadInvoice, useMyOrder } from '../hooks/useMyOrders';
import { OrderView } from './OrderView';
import { QueryState } from './QueryState';

/** One of the customer's orders (ACC-2); the order emails link here. */
export function OrderDetail({ number }: { number: string }) {
  const t = useTranslations('account.order');
  const messages = useTranslations();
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
    <OrderView order={data}>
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
    </OrderView>
  );
}
