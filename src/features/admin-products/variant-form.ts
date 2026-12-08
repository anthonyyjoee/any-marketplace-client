import { z } from 'zod';

import type { ProductType } from './admin-products.constants';
import { centimetres, grams, skuField } from './product-form';
import type { AdminVariant, UpdateVariantBody } from './products.api';

/** A variant's SKU, on-sale switch and, for physical products, weight and size. */
export function variantDetailsSchema(type: ProductType) {
  const isPhysical = type === 'physical';
  const skip = z.string().transform(() => null);
  return z.object({
    sku: skuField,
    isActive: z.boolean(),
    weightG: isPhysical ? grams : skip,
    lengthCm: isPhysical ? centimetres : skip,
    widthCm: isPhysical ? centimetres : skip,
    heightCm: isPhysical ? centimetres : skip,
  });
}

type Schema = ReturnType<typeof variantDetailsSchema>;
export type VariantDetailsValues = z.input<Schema>;

export const VARIANT_FORM_FIELDS = [
  'sku',
  'isActive',
  'weightG',
  'lengthCm',
  'widthCm',
  'heightCm',
] as const;

const text = (value: number | null) => (value === null ? '' : String(value));

export function toVariantDetailsValues(variant: AdminVariant): VariantDetailsValues {
  return {
    sku: variant.sku,
    isActive: variant.isActive,
    weightG: text(variant.weightG),
    lengthCm: text(variant.lengthCm),
    widthCm: text(variant.widthCm),
    heightCm: text(variant.heightCm),
  };
}

/** The body of `PATCH …/variants/{id}`; a digital variant has no weight or size to send. */
export function toVariantBody(values: z.output<Schema>): UpdateVariantBody {
  const { sku, isActive, weightG, lengthCm, widthCm, heightCm } = values;
  if (weightG === null) return { sku, isActive };
  return { sku, isActive, weightG, lengthCm, widthCm, heightCm };
}
