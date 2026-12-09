'use client';

import { ShoppingCart } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { Link } from '@/i18n/navigation';
import { errorMessageKey } from '@/lib/api/error-messages';

import { stockDetails } from '../cart-errors';
import { MAX_LINE_QUANTITY } from '../cart.constants';
import { useAddToCart } from '../hooks/useCartMutations';
import { QuantityStepper } from './QuantityStepper';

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
    setQuantity(next);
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
        <QuantityStepper
          value={quantity}
          onChange={change}
          max={MAX_LINE_QUANTITY}
          label={t('quantity')}
        />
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
