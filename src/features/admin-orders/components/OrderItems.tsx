'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { ConfirmDialog, FormSection } from '@/features/admin-shell';
import { formatDate, formatRupiah } from '@/lib/format';

import { useResetDownloads } from '../hooks/useOrderMutations';
import type { AdminOrder } from '../orders.api';

type OrderItemsProps = { order: AdminOrder };
type OrderItem = AdminOrder['items'][number];

/** What was bought, as it was at checkout, and what the order came to. */
export function OrderItems({ order }: OrderItemsProps) {
  const t = useTranslations('admin.orders.detail');
  const locale = useLocale();
  const [resetting, setResetting] = useState<OrderItem | null>(null);
  const reset = useResetDownloads(order.number);

  function close() {
    setResetting(null);
    reset.reset();
  }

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
              {item.downloads ? (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span>
                    {t('items.downloads', { used: item.downloads.used, max: item.downloads.max })}
                    {item.downloads.lastAt
                      ? ` · ${t('items.lastDownload', { date: formatDate(item.downloads.lastAt, locale) })}`
                      : null}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={item.downloads.used === 0}
                    onClick={() => setResetting(item)}
                  >
                    {t('items.resetDownloads')}
                  </Button>
                </div>
              ) : null}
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
      {resetting?.downloads ? (
        <ConfirmDialog
          title={t('items.resetTitle', { item: resetting.name[locale] })}
          description={t('items.resetDescription', {
            used: resetting.downloads.used,
            max: resetting.downloads.max,
          })}
          confirmLabel={t('items.resetConfirm')}
          pendingLabel={t('items.resetting')}
          confirmVariant="default"
          isPending={reset.isPending}
          error={reset.error}
          onConfirm={() => reset.mutate(resetting.id, { onSuccess: close })}
          onClose={close}
        />
      ) : null}
    </FormSection>
  );
}
