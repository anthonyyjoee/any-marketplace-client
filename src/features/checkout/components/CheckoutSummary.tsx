import { useTranslations } from 'next-intl';

import type { Cart } from '@/features/cart';
import { formatRupiah } from '@/lib/format';

type CheckoutSummaryProps = {
  cart: Cart;
  /** The chosen service's cost; undefined until one is chosen. */
  shippingCost?: number;
};

/** What is being bought and what it comes to, beside every step. */
export function CheckoutSummary({ cart, shippingCost }: CheckoutSummaryProps) {
  const t = useTranslations('checkout.summary');
  const shipping = cart.hasPhysical ? shippingCost : 0;
  return (
    <section
      aria-labelledby="checkout-summary"
      className="flex h-fit flex-col gap-4 rounded-lg border border-border p-6"
    >
      <h2 id="checkout-summary" className="text-lg">
        {t('title')}
      </h2>
      <ul className="flex flex-col gap-3" aria-label={t('itemsLabel')}>
        {cart.items.map((line) => (
          <li key={line.id} className="flex justify-between gap-4 text-sm">
            <div className="flex flex-col">
              <span>{line.name}</span>
              {line.options.length > 0 ? (
                <span className="text-muted-foreground">
                  {line.options.map((option) => option.value).join(' · ')}
                </span>
              ) : null}
              <span className="text-muted-foreground">
                {t('quantity', { quantity: line.quantity, price: formatRupiah(line.price) })}
              </span>
            </div>
            <span>{formatRupiah(line.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <dl className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt>{t('subtotal')}</dt>
          <dd>{formatRupiah(cart.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>{t('shipping')}</dt>
          <dd>
            {!cart.hasPhysical
              ? t('noShipping')
              : shipping === undefined
                ? t('shippingLater')
                : formatRupiah(shipping)}
          </dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-border pt-2 text-base">
          <dt className="font-semibold">{t('total')}</dt>
          <dd className="font-semibold text-price">
            {formatRupiah(cart.subtotal + (shipping ?? 0))}
          </dd>
        </div>
      </dl>
    </section>
  );
}
