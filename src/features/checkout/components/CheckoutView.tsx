'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { useCart } from '@/features/cart';
import { Link } from '@/i18n/navigation';
import { errorMessageKey } from '@/lib/api/error-messages';

import { useProfile } from '../hooks/useProfile';
import { CheckoutSteps } from './CheckoutSteps';

/** Checkout, once the cart and the customer's profile have loaded and the cart can be bought. */
export function CheckoutView() {
  const t = useTranslations('checkout');
  const messages = useTranslations();
  const cart = useCart();
  const profile = useProfile();

  if (cart.isPending || profile.isPending) {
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
  if (!cart.data.canCheckout) {
    return (
      <div className="flex flex-col items-center gap-4 py-section text-center">
        <p className="text-lg">{cart.data.items.length === 0 ? t('empty') : t('notReady')}</p>
        <Button asChild>
          <Link href="/cart">{t('backToCart')}</Link>
        </Button>
      </div>
    );
  }

  return <CheckoutSteps cart={cart.data} profile={profile.data ?? null} />;
}
