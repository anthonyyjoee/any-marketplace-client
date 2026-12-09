'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { Link } from '@/i18n/navigation';
import { errorMessageKey } from '@/lib/api/error-messages';
import { formatRupiah } from '@/lib/format';

import { useCart } from '../hooks/useCart';
import { CartLineItem } from './CartLineItem';

/** Lines whose images load right away: the ones above the fold. */
const EAGER_LINES = 3;

/** The cart page: its lines, then the subtotal and the way to checkout. */
export function CartView() {
  const t = useTranslations('cart.page');
  const messages = useTranslations();
  const cart = useCart();

  if (cart.isPending) {
    return (
      <p role="status" className="py-section text-center text-muted-foreground">
        {t('loading')}
      </p>
    );
  }
  if (cart.isError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{messages(errorMessageKey(cart.error))}</FormAlert>
        <Button variant="outline" onClick={() => void cart.refetch()}>
          {t('retry')}
        </Button>
      </div>
    );
  }
  if (cart.data.items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-section text-center">
        <p className="text-lg">{t('empty')}</p>
        <Button asChild>
          <Link href="/products">{t('browse')}</Link>
        </Button>
      </div>
    );
  }

  const { items, itemCount, subtotal, canCheckout } = cart.data;
  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <ul
        className="divide-y divide-border border-y border-border lg:col-span-2"
        aria-label={t('itemsLabel')}
      >
        {items.map((line, index) => (
          <CartLineItem key={line.id} line={line} eager={index < EAGER_LINES} />
        ))}
      </ul>
      <section
        aria-labelledby="cart-summary"
        className="flex h-fit flex-col gap-4 rounded-lg border border-border p-6"
      >
        <h2 id="cart-summary" className="text-lg">
          {t('summary')}
        </h2>
        <dl className="flex items-baseline justify-between gap-4">
          <dt>{t('subtotal', { count: itemCount })}</dt>
          <dd className="text-xl font-semibold text-price">{formatRupiah(subtotal)}</dd>
        </dl>
        <p className="text-sm text-muted-foreground">{t('shippingNote')}</p>
        {canCheckout ? (
          <Button asChild size="lg">
            <Link href="/checkout">{t('checkout')}</Link>
          </Button>
        ) : (
          <>
            <Button size="lg" disabled>
              {t('checkout')}
            </Button>
            <p className="text-sm text-destructive">{t('fixIssues')}</p>
          </>
        )}
      </section>
    </div>
  );
}
