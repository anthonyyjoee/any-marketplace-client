'use client';

import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';

import { FormField } from '@/components/ui/form-field';
import { useFieldError } from '@/features/admin-shell';

import {
  MAX_DIMENSION_CM,
  MAX_PRICE,
  MAX_STOCK,
  MAX_WEIGHT_G,
  SKU_MAX_LENGTH,
} from '../admin-products.constants';
import type { ProductFormValues } from '../product-form';

const DIMENSIONS = ['lengthCm', 'widthCm', 'heightCm'] as const;

/** SKU, price and stock of a new product; options and more variants come after it's created. */
export function FirstVariantFields() {
  const t = useTranslations('admin.products.form');
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<ProductFormValues>();
  const fieldError = useFieldError();
  const isPhysical = useWatch({ control, name: 'type' }) === 'physical';
  const variantErrors = errors.variant;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <FormField
        id="variant-sku"
        label={t('sku')}
        hint={t('skuHint')}
        autoCapitalize="characters"
        error={fieldError(variantErrors?.sku, SKU_MAX_LENGTH)}
        {...register('variant.sku')}
      />
      <FormField
        id="variant-price"
        label={t('price')}
        inputMode="numeric"
        error={fieldError(variantErrors?.price, MAX_PRICE)}
        {...register('variant.price')}
      />
      <FormField
        id="variant-compare-at"
        label={t('compareAtPrice')}
        inputMode="numeric"
        hint={t('compareAtHint')}
        error={fieldError(variantErrors?.compareAtPrice, MAX_PRICE)}
        {...register('variant.compareAtPrice')}
      />
      {isPhysical ? (
        <>
          <FormField
            id="variant-stock"
            label={t('stock')}
            inputMode="numeric"
            error={fieldError(variantErrors?.stock, MAX_STOCK)}
            {...register('variant.stock')}
          />
          <FormField
            id="variant-weight"
            label={t('weight')}
            inputMode="numeric"
            hint={t('weightHint')}
            error={fieldError(variantErrors?.weightG, MAX_WEIGHT_G)}
            {...register('variant.weightG')}
          />
          {DIMENSIONS.map((dimension) => (
            <FormField
              key={dimension}
              id={`variant-${dimension}`}
              label={t(dimension)}
              inputMode="numeric"
              error={fieldError(variantErrors?.[dimension], MAX_DIMENSION_CM)}
              {...register(`variant.${dimension}`)}
            />
          ))}
        </>
      ) : null}
    </div>
  );
}
