'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { ADMIN_CUSTOMERS, ADMIN_ORDERS } from '@/config/admin';
import { OrderStatusBadge } from '@/features/admin-orders';
import { FormSection, PageHeader } from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';
import { formatDate, formatPhone, formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';

import { useCustomer } from '../hooks/useCustomers';

type CustomerDetailProps = { id: string };

/** A customer's page: contact details, what they have spent, addresses and latest orders. */
export function CustomerDetail({ id }: CustomerDetailProps) {
  const t = useTranslations('admin.customers.detail');
  const locale = useLocale();
  const messages = useTranslations();
  const { data: customer, error } = useCustomer(id);
  const back = (
    <Link href={ADMIN_CUSTOMERS} className={cn(buttonVariants({ variant: 'link' }), 'w-fit px-0')}>
      <ArrowLeft aria-hidden />
      {t('back')}
    </Link>
  );

  if (!customer) {
    return (
      <div className="flex flex-col gap-6">
        {back}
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
      {back}
      <PageHeader
        title={customer.name ?? customer.email ?? t('unnamed')}
        description={t('joined', { date: formatDate(customer.createdAt, locale, { time: false }) })}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <FormSection title={t('contact')}>
          <dl className="flex flex-col gap-1 text-sm">
            <dt className="text-muted-foreground">{t('email')}</dt>
            <dd>{customer.email ?? '—'}</dd>
            <dt className="text-muted-foreground">{t('phone')}</dt>
            <dd>{customer.phone ? formatPhone(customer.phone) : '—'}</dd>
            <dt className="text-muted-foreground">{t('language')}</dt>
            <dd>{t(`languages.${customer.locale}`)}</dd>
          </dl>
        </FormSection>
        <FormSection title={t('spending')}>
          <dl className="flex flex-col gap-1 text-sm">
            <dt className="text-muted-foreground">{t('totalSpent')}</dt>
            <dd className="text-lg font-semibold">{formatRupiah(customer.totalSpent)}</dd>
            <dt className="text-muted-foreground">{t('orderCount')}</dt>
            <dd>{customer.orderCount}</dd>
            <dt className="text-muted-foreground">{t('lastOrder')}</dt>
            <dd>{customer.lastOrderAt ? formatDate(customer.lastOrderAt, locale) : '—'}</dd>
          </dl>
        </FormSection>
        <FormSection title={t('addresses')}>
          {customer.addresses.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('noAddresses')}</p>
          ) : (
            <ul className="flex flex-col gap-3 text-sm">
              {customer.addresses.map((address) => (
                <li key={address.id} className="flex flex-col">
                  <span className="flex items-center gap-2 font-medium">
                    {address.recipient}
                    {address.isDefault ? <Badge variant="secondary">{t('default')}</Badge> : null}
                  </span>
                  <span>{address.line}</span>
                  <span className="text-muted-foreground">
                    {address.destination.city}, {address.destination.province}{' '}
                    {address.destination.postalCode}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </FormSection>
      </div>
      <FormSection
        title={t('recentOrders')}
        actions={
          customer.orderCount > 0 ? (
            <Link
              href={`${ADMIN_ORDERS}?customerId=${customer.id}`}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              {t('allOrders')}
            </Link>
          ) : null
        }
      >
        {customer.recentOrders.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('noOrders')}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border text-sm">
            {customer.recentOrders.map((order) => (
              <li
                key={order.number}
                className="flex flex-wrap items-center justify-between gap-3 py-2 first:pt-0"
              >
                <span className="flex items-center gap-2">
                  <Link
                    href={`${ADMIN_ORDERS}/${order.number}`}
                    className="font-medium hover:underline"
                  >
                    {order.number}
                  </Link>
                  <OrderStatusBadge status={order.status} />
                </span>
                <span className="text-muted-foreground">{formatDate(order.createdAt, locale)}</span>
                <span>{formatRupiah(order.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </FormSection>
    </div>
  );
}
