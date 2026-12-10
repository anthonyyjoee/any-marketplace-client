import { z } from 'zod';

import { wholeNumber } from '@/features/admin-shell';
import type { ShippingDestination } from '@/features/checkout';

import { FLAT_RATE_ZONES, MAX_COURIERS, MAX_FLAT_RATE } from './admin-settings.constants';
import type { FlatRateZone } from './admin-settings.constants';
import type { AdminShippingSettings, ShippingOrigin, ShippingSettingsInput } from './settings.api';

const flatRate = wholeNumber(MAX_FLAT_RATE);

export const shippingFormSchema = z.object({
  origin: z
    .object({ id: z.number(), label: z.string(), province: z.string(), city: z.string() })
    .nullable(),
  couriers: z.array(z.string()).min(1, 'atLeastOne').max(MAX_COURIERS, 'tooMany'),
  flatRates: z.object({ sameCity: flatRate, sameProvince: flatRate, elsewhere: flatRate }),
});

export type ShippingFormValues = z.input<typeof shippingFormSchema>;
export type ShippingFormOutput = z.output<typeof shippingFormSchema>;

/** Fields an API error may name, as form paths. */
export const SHIPPING_FORM_FIELDS = [
  'origin',
  'couriers',
  ...FLAT_RATE_ZONES.map((zone) => `flatRates.${zone}` as const),
] as const;

export function toShippingFormValues(settings: AdminShippingSettings): ShippingFormValues {
  const { sameCity, sameProvince, elsewhere } = settings.flatRates;
  return {
    origin: settings.origin,
    couriers: settings.couriers,
    flatRates: {
      sameCity: String(sameCity),
      sameProvince: String(sameProvince),
      elsewhere: String(elsewhere),
    } satisfies Record<FlatRateZone, string>,
  };
}

/** Couriers keep the order of the provider's list, whatever order they were ticked in. */
export function toShippingBody(
  values: ShippingFormOutput,
  available: AdminShippingSettings['availableCouriers'],
): ShippingSettingsInput {
  const chosen = new Set(values.couriers);
  return {
    origin: values.origin,
    couriers: available.map((courier) => courier.code).filter((code) => chosen.has(code)),
    flatRates: values.flatRates,
  };
}

/** The part of a searched place the settings keep. */
export function toOrigin({ id, label, province, city }: ShippingDestination): ShippingOrigin {
  return { id, label, province, city };
}
