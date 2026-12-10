import { useTranslations } from 'next-intl';

import { FLAT_RATE_COURIER } from '../checkout.constants';

type NamedRate = { courier: string; courierName: string; service: string };

/** A rate as the customer reads it: the courier and service (`JNE REG`), or the flat rate by name. */
export function useRateName(): (rate: NamedRate) => string {
  const t = useTranslations('checkout.shipping');
  return (rate) =>
    rate.courier === FLAT_RATE_COURIER ? t('flatRateName') : `${rate.courierName} ${rate.service}`;
}
