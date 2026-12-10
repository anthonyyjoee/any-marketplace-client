'use client';

import { useLocale, useTranslations } from 'next-intl';

import { FormSection } from '@/features/admin-shell';
import { formatRupiah } from '@/lib/format';

import type { AdminOrder } from '../orders.api';

type OrderItemsProps = { order: AdminOrder };

/** What was bought, as it was at checkout, and what the order came to. */
export function OrderItems({ order }: OrderItemsProps) {
  const t = useTranslations('admin.orders.detail');
  const locale = useLocale();
  return (
    <FormSection title={t('items.title')}>
      <ul className="flex flex-col divide-y divide-border">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-4 py-3 first:pt-0">
            <div className="flex flex-col gap-1">
              <span className="font-medium">{item.name[locale]}</span>
              <span className="text-sm text-muted-foreground">
                {[
                  ...item.options.map(
                    (option) => `${option.name[locale]}: ${option.value[locale]}`,
                  ),
                  item.sku,
                ].join(' · ')}
              </span>
              <span className="text-sm text-muted-foreground">
                {t('items.quantity', { quantity: item.quantity, price: formatRupiah(item.price) })}
              </span>
            </div>
            <span className="whitespace-nowrap">{formatRupiah(item.total)}</span>
          </li>
        ))}
      </ul>
      <dl className="flex flex-col gap-1 border-t border-border pt-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{t('items.subtotal')}</dt>
          <dd>{formatRupiah(order.subtotal)}</dd>
        </div>
        {order.shipping ? (
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{t('items.shipping')}</dt>
            <dd>{formatRupiah(order.shippingCost)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4 font-semibold">
          <dt>{t('items.total')}</dt>
          <dd>{formatRupiah(order.total)}</dd>
        </div>
      </dl>
    </FormSection>
  );
}
