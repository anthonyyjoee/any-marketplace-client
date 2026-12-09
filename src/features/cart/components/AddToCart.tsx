'use client';

import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { Link } from '@/i18n/navigation';
import { errorMessageKey } from '@/lib/api/error-messages';

import { stockDetails } from '../cart-errors';
import { MAX_LINE_QUANTITY } from '../cart.constants';
import { useAddToCart } from '../hooks/useCartMutations';

type AddToCartProps = {
  /** The chosen variant; none while the choices don't match one. */
  variant: { id: string; soldOut: boolean } | undefined;
};

/** Quantity and the add button for the chosen variant; sold out variants can't be added. */
export function AddToCart({ variant }: AddToCartProps) {
  const t = useTranslations('cart.add');
  const messages = useTranslations();
  const [quantity, setQuantity] = useState(1);
  const add = useAddToCart();
  const disabled = !variant || variant.soldOut || add.isPending;
  const stock = stockDetails(add.error);

  const change = (next: number) => {
    setQuantity(Math.min(MAX_LINE_QUANTITY, Math.max(1, next)));
    add.reset();
  };

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (variant) add.mutate({ variantId: variant.id, quantity });
      }}
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center rounded-md border border-input">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t('decrease')}
            disabled={quantity <= 1}
            onClick={() => change(quantity - 1)}
          >
            <Minus aria-hidden />
          </Button>
          <input
            // Text, not number: no spinner arrows next to the - and + buttons.
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={quantity}
            onChange={(event) => change(Number(event.target.value.replace(/\D/g, '')) || 1)}
            aria-label={t('quantity')}
            className="h-control w-12 bg-transparent text-center text-sm outline-ring focus-visible:outline-2"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t('increase')}
            disabled={quantity >= MAX_LINE_QUANTITY}
            onClick={() => change(quantity + 1)}
          >
            <Plus aria-hidden />
          </Button>
        </div>
        <Button type="submit" size="lg" disabled={disabled} className="flex-1">
          <ShoppingCart aria-hidden />
          {variant?.soldOut ? t('soldOut') : add.isPending ? t('adding') : t('submit')}
        </Button>
      </div>
      {add.isSuccess && (
        <FormAlert variant="success">
          {t('added')}{' '}
          <Link href="/cart" className="font-medium underline">
            {t('viewCart')}
          </Link>
        </FormAlert>
      )}
      {add.isError && (
        <FormAlert>
          {stock
            ? t(stock.inCart > 0 ? 'notEnoughStockInCart' : 'notEnoughStock', stock)
            : messages(errorMessageKey(add.error))}
        </FormAlert>
      )}
    </form>
  );
}
