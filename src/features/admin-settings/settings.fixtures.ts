import type { ShippingDestination } from '@/features/checkout';

import type { AdminShippingSettings } from './settings.api';

/** The defaults the API returns before the admin first saves: no origin, three couriers. */
export function shippingSettings(
  overrides: Partial<AdminShippingSettings> = {},
): AdminShippingSettings {
  return {
    origin: null,
    couriers: ['jne', 'jnt', 'sicepat'],
    flatRates: { sameCity: 10_000, sameProvince: 20_000, elsewhere: 35_000 },
    availableCouriers: [
      { code: 'jne', name: 'JNE' },
      { code: 'jnt', name: 'J&T Express' },
      { code: 'sicepat', name: 'SiCepat' },
      { code: 'anteraja', name: 'AnterAja' },
    ],
    ...overrides,
  };
}

export const sidoarjo: ShippingDestination = {
  id: 17_473,
  label: 'MODONG, TULANGAN, SIDOARJO, JAWA TIMUR, 61273',
  province: 'JAWA TIMUR',
  city: 'SIDOARJO',
  district: 'TULANGAN',
  subdistrict: 'MODONG',
  postalCode: '61273',
};
