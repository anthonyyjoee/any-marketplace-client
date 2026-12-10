import { describe, expect, it } from 'vitest';

import { shippingSettings, sidoarjo } from './settings.fixtures';
import {
  shippingFormSchema,
  toOrigin,
  toShippingBody,
  toShippingFormValues,
} from './shipping-form';

describe('shipping form', () => {
  it('turns the settings into form values and back', () => {
    const settings = shippingSettings();
    const values = shippingFormSchema.parse(toShippingFormValues(settings));

    expect(toShippingBody(values, settings.availableCouriers)).toEqual({
      origin: null,
      couriers: ['jne', 'jnt', 'sicepat'],
      flatRates: { sameCity: 10_000, sameProvince: 20_000, elsewhere: 35_000 },
    });
  });

  it('keeps the provider’s courier order and reads rupiah typed with dots', () => {
    const settings = shippingSettings();
    const values = shippingFormSchema.parse({
      origin: toOrigin(sidoarjo),
      couriers: ['anteraja', 'jne'],
      flatRates: { sameCity: '12.000', sameProvince: '25 000', elsewhere: '40000' },
    });

    expect(toShippingBody(values, settings.availableCouriers)).toEqual({
      origin: { id: 17_473, label: sidoarjo.label, province: 'JAWA TIMUR', city: 'SIDOARJO' },
      couriers: ['jne', 'anteraja'],
      flatRates: { sameCity: 12_000, sameProvince: 25_000, elsewhere: 40_000 },
    });
  });

  it('needs one to ten couriers and whole flat rates up to Rp 5.000.000', () => {
    const tooFew = shippingFormSchema.safeParse({
      origin: null,
      couriers: [],
      flatRates: { sameCity: '', sameProvince: '1,5', elsewhere: '5000001' },
    });

    expect(tooFew.error?.issues.map((issue) => [issue.path.join('.'), issue.message])).toEqual([
      ['couriers', 'atLeastOne'],
      ['flatRates.sameCity', 'required'],
      ['flatRates.sameProvince', 'wholeNumber'],
      ['flatRates.elsewhere', 'tooLarge'],
    ]);
    const eleven = Array.from({ length: 11 }, (_, index) => `c${index}`);
    expect(
      shippingFormSchema.safeParse({
        ...toShippingFormValues(shippingSettings()),
        couriers: eleven,
      }).error?.issues[0]?.message,
    ).toBe('tooMany');
  });
});
