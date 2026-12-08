import { describe, expect, it } from 'vitest';

import { buildVariant } from './products.fixtures';
import { toVariantBody, toVariantDetailsValues, variantDetailsSchema } from './variant-form';

describe('variant form', () => {
  it('round-trips a physical variant', () => {
    const variant = buildVariant({ sku: 'KOPI-250', weightG: 250, lengthCm: 10 });
    const values = variantDetailsSchema('physical').parse(toVariantDetailsValues(variant));

    expect(toVariantBody(values)).toEqual({
      sku: 'KOPI-250',
      isActive: true,
      weightG: 250,
      lengthCm: 10,
      widthCm: null,
      heightCm: null,
    });
  });

  it('sends only the SKU and switch of a digital variant', () => {
    const variant = buildVariant({ weightG: null, isActive: false });
    const values = variantDetailsSchema('digital').parse(toVariantDetailsValues(variant));

    expect(toVariantBody(values)).toEqual({ sku: variant.sku, isActive: false });
  });

  it('needs a weight above 0 for a physical variant', () => {
    const result = variantDetailsSchema('physical').safeParse({
      ...toVariantDetailsValues(buildVariant()),
      weightG: '0',
    });

    expect(result.error?.issues[0]).toMatchObject({ path: ['weightG'], message: 'positive' });
  });
});
