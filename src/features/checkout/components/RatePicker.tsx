'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { errorMessageKey } from '@/lib/api/error-messages';
import { formatRupiah } from '@/lib/format';

import type { ShippingDestination } from '../checkout.api';
import { FLAT_RATE_COURIER } from '../checkout.constants';
import { useRateName } from '../hooks/useRateName';
import { useShippingRates } from '../hooks/useShipping';
import { rateKey } from '../schemas';

type RatePickerProps = {
  destination: ShippingDestination | null;
  weightG: number;
  value: string;
  onChange: (key: string) => void;
  error?: string;
};

/** The courier services to the chosen area, cheapest first (CHK-2). */
export function RatePicker({ destination, weightG, value, onChange, error }: RatePickerProps) {
  const t = useTranslations('checkout.shipping');
  const messages = useTranslations();
  const rates = useShippingRates(destination, weightG);
  const rateName = useRateName();

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-sm font-medium">{t('rates')}</legend>
      {destination === null ? (
        <p className="text-sm text-muted-foreground">{t('ratesPickArea')}</p>
      ) : rates.isPending ? (
        <p role="status" className="text-sm text-muted-foreground">
          {t('ratesLoading')}
        </p>
      ) : rates.isError ? (
        <div className="flex flex-col items-start gap-2">
          <FormAlert>{messages(errorMessageKey(rates.error))}</FormAlert>
          <Button variant="outline" size="sm" onClick={() => void rates.refetch()}>
            {t('retry')}
          </Button>
        </div>
      ) : rates.data.rates.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('noRates')}</p>
      ) : (
        <>
          {rates.data.source === 'flat' ? (
            <p className="text-sm text-muted-foreground">{t('flatRate')}</p>
          ) : null}
          {rates.data.rates.map((rate) => {
            const key = rateKey(rate);
            return (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-3 rounded-md border border-border px-3 py-2 has-checked:border-primary"
              >
                <input
                  type="radio"
                  name="shipping-rate"
                  value={key}
                  checked={value === key}
                  onChange={() => onChange(key)}
                  className="accent-primary"
                />
                <span className="flex flex-1 flex-col text-sm">
                  <span className="font-medium">{rateName(rate)}</span>
                  {rate.etd ? (
                    <span className="text-muted-foreground">{t('etd', { etd: rate.etd })}</span>
                  ) : rate.courier === FLAT_RATE_COURIER ? null : (
                    <span className="text-muted-foreground">{rate.description}</span>
                  )}
                </span>
                <span className="text-sm font-medium">{formatRupiah(rate.cost)}</span>
              </label>
            );
          })}
        </>
      )}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </fieldset>
  );
}
