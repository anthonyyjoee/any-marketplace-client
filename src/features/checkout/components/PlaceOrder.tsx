'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/api-error';
import { errorMessageKey } from '@/lib/api/error-messages';
import { formatRupiah } from '@/lib/format';

import type { CheckoutContact, ShippingChoice } from '../checkout.types';
import { usePlaceOrder } from '../hooks/usePlaceOrder';

type PlaceOrderProps = {
  contact: CheckoutContact;
  shipping: ShippingChoice | null;
  total: number;
  /** The service's price changed: the customer picks one again. */
  onShippingChanged: () => void;
};

/** The last step: place the order and go to the payment page (CHK-3). */
export function PlaceOrder({ contact, shipping, total, onShippingChanged }: PlaceOrderProps) {
  const t = useTranslations('checkout.review');
  const messages = useTranslations();
  const place = usePlaceOrder();
  // Once placed, the page is on its way to the payment page; another click must not go through.
  const isBusy = place.isPending || (place.isSuccess && place.data.checkoutUrl !== null);
  const isStillPlacing = place.isSuccess && place.data.checkoutUrl === null;

  function handlePlace() {
    place.mutate(
      { contact, shipping: shipping?.shipping ?? null },
      {
        onError: (error) => {
          if (error instanceof ApiError && error.code === 'SHIPPING_RATE_CHANGED') {
            onShippingChanged();
          }
        },
      },
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {place.isError ? <FormAlert>{messages(errorMessageKey(place.error))}</FormAlert> : null}
      {isStillPlacing ? <FormAlert variant="success">{t('stillPlacing')}</FormAlert> : null}
      <p className="text-sm text-muted-foreground">{t('paymentNote')}</p>
      <p className="text-sm text-muted-foreground">
        {t.rich('terms', {
          link: (chunks) => (
            <Link href="/terms" className="text-primary underline underline-offset-4">
              {chunks}
            </Link>
          ),
        })}
      </p>
      <Button size="lg" className="self-start" disabled={isBusy} onClick={handlePlace}>
        {isBusy ? t('placing') : t('pay', { total: formatRupiah(total) })}
      </Button>
    </div>
  );
}
