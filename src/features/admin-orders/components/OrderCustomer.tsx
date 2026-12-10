'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { ADMIN_CUSTOMERS, ADMIN_ORDERS } from '@/config/admin';
import { FormSection } from '@/features/admin-shell';
import { formatPhone } from '@/lib/format';

import { CUSTOMER_PARAM, FLAT_RATE_COURIER } from '../admin-orders.constants';
import { addressLines } from '../order-display';
import type { AdminOrder } from '../orders.api';

type OrderCustomerProps = { order: AdminOrder };

/** Who ordered, and where and how it ships. */
export function OrderCustomer({ order }: OrderCustomerProps) {
  const t = useTranslations('admin.orders.detail');
  const { customer, shipping } = order;
  const courier =
    shipping?.courier === FLAT_RATE_COURIER
      ? t('shipping.flatRate')
      : [shipping?.courier?.toUpperCase(), shipping?.service].filter(Boolean).join(' ');
  return (
    <FormSection title={t('customer.title')}>
      <div className="flex flex-col gap-1 text-sm">
        <span className="flex flex-wrap items-center gap-2 font-medium">
          {customer.name}
          {customer.userId ? null : <Badge variant="outline">{t('customer.guest')}</Badge>}
        </span>
        <a href={`mailto:${customer.email}`} className="w-fit hover:underline">
          {customer.email}
        </a>
        <span>{formatPhone(customer.phone)}</span>
        {customer.userId ? (
          <>
            <Link
              href={`${ADMIN_CUSTOMERS}/${customer.userId}`}
              className="w-fit text-primary hover:underline"
            >
              {t('customer.profile')}
            </Link>
            <Link
              href={`${ADMIN_ORDERS}?${CUSTOMER_PARAM}=${customer.userId}`}
              className="w-fit text-primary hover:underline"
            >
              {t('customer.allOrders')}
            </Link>
          </>
        ) : null}
      </div>
      {shipping ? (
        <div className="flex flex-col gap-1 border-t border-border pt-4 text-sm">
          <h3 className="font-medium">{t('shipping.title')}</h3>
          <span>
            {shipping.address.recipient} · {formatPhone(shipping.address.phone)}
          </span>
          {addressLines(shipping.address).map((line) => (
            <span key={line}>{line}</span>
          ))}
          <span className="text-muted-foreground">
            {t('shipping.courier', { courier: courier || '—' })}
          </span>
          {shipping.trackingNo ? (
            <span className="text-muted-foreground">
              {t('shipping.trackingNo', { trackingNo: shipping.trackingNo })}
            </span>
          ) : null}
          <Link
            href={`${ADMIN_ORDERS}/${order.number}/packing-slip`}
            className="w-fit text-primary hover:underline"
          >
            {t('shipping.packingSlip')}
          </Link>
        </div>
      ) : (
        <p className="border-t border-border pt-4 text-sm text-muted-foreground">
          {t('shipping.none')}
        </p>
      )}
    </FormSection>
  );
}
