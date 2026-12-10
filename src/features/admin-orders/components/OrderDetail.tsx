'use client';

import { useLocale, useTranslations } from 'next-intl';

import { FormAlert } from '@/components/ui/form-alert';
import { PageHeader } from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';
import { formatDate } from '@/lib/format';

import { useOrder } from '../hooks/useOrder';
import { BackToOrders } from './BackToOrders';
import { OrderCustomer } from './OrderCustomer';
import { OrderItems } from './OrderItems';
import { OrderNotes } from './OrderNotes';
import { OrderPayment } from './OrderPayment';
import { OrderRefunds } from './OrderRefunds';
import { OrderStatusBadge } from './OrderStatusBadge';
import { OrderTimeline } from './OrderTimeline';
import { StatusActions } from './StatusActions';

type OrderDetailProps = { number: string };

/** An order's page: what was bought, by whom, its payment and history, and what to do next. */
export function OrderDetail({ number }: OrderDetailProps) {
  const t = useTranslations('admin.orders.detail');
  const locale = useLocale();
  const messages = useTranslations();
  const { data: order, error } = useOrder(number);

  if (!order) {
    return (
      <div className="flex flex-col gap-6">
        <BackToOrders />
        {error ? (
          <FormAlert>{messages(errorMessageKey(error))}</FormAlert>
        ) : (
          <p className="text-muted-foreground">{t('loading')}</p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <BackToOrders />
      <PageHeader
        title={t('title', { number: order.number })}
        description={t('placed', { date: formatDate(order.createdAt, locale) })}
        actions={
          <>
            <OrderStatusBadge status={order.status} />
            <StatusActions order={order} />
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <OrderItems order={order} />
          <OrderRefunds order={order} />
          <OrderTimeline order={order} />
        </div>
        <div className="flex flex-col gap-6">
          <OrderCustomer order={order} />
          <OrderPayment order={order} />
          <OrderNotes order={order} />
        </div>
      </div>
    </div>
  );
}
