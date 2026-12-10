import { useTranslations } from 'next-intl';

import { formatRupiah } from '@/lib/format';

import type { CustomerOrder } from '../account.types';

/** The items as bought and what the order came to. */
export function OrderLines({ order }: { order: CustomerOrder }) {
  const t = useTranslations('account.order');
  return (
    <section aria-labelledby="order-items" className="flex flex-col gap-3">
      <h2 id="order-items" className="text-lg">
        {t('items')}
      </h2>
      <ul className="divide-y divide-border border-y border-border">
        {order.items.map((item, index) => (
          <li key={`${item.sku}-${index}`} className="flex justify-between gap-4 py-3 text-sm">
            <div className="flex flex-col">
              <span className="font-medium">{item.name}</span>
              {item.options.length > 0 ? (
                <span className="text-muted-foreground">
                  {item.options.map((option) => `${option.name}: ${option.value}`).join(' · ')}
                </span>
              ) : null}
              <span className="text-muted-foreground">
                {t('quantity', { quantity: item.quantity, price: formatRupiah(item.price) })}
              </span>
            </div>
            <span>{formatRupiah(item.total)}</span>
          </li>
        ))}
      </ul>
      <dl className="flex flex-col gap-1 text-sm">
        <div className="flex justify-between gap-4">
          <dt>{t('subtotal')}</dt>
          <dd>{formatRupiah(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>{t('shippingCost')}</dt>
          <dd>{formatRupiah(order.shippingCost)}</dd>
        </div>
        <div className="flex justify-between gap-4 text-base font-semibold">
          <dt>{t('total')}</dt>
          <dd className="text-price">{formatRupiah(order.total)}</dd>
        </div>
      </dl>
    </section>
  );
}
