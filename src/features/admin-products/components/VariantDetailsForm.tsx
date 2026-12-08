'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { FormField } from '@/components/ui/form-field';
import { useFormErrors } from '@/features/admin-shell';

import { MAX_DIMENSION_CM, MAX_WEIGHT_G, SKU_MAX_LENGTH } from '../admin-products.constants';
import { useUpdateVariant } from '../hooks/useVariantMutations';
import { variantLabel } from '../product-display';
import type { AdminProduct, AdminVariant } from '../products.api';
import {
  toVariantBody,
  toVariantDetailsValues,
  VARIANT_FORM_FIELDS,
  variantDetailsSchema,
} from '../variant-form';
import type { VariantDetailsValues } from '../variant-form';

const DIMENSIONS = ['lengthCm', 'widthCm', 'heightCm'] as const;

type VariantDetailsFormProps = { product: AdminProduct; variant: AdminVariant };

/** One variant's SKU, weight and size, and whether it is on sale. */
export function VariantDetailsForm({ product, variant }: VariantDetailsFormProps) {
  const t = useTranslations('admin.products.variants');
  const form = useTranslations('admin.products.form');
  const update = useUpdateVariant();
  const [isSaved, setIsSaved] = useState(false);
  const isPhysical = product.type === 'physical';
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(variantDetailsSchema(product.type)),
    defaultValues: toVariantDetailsValues(variant),
  });
  const { formError, clearFormError, showApiError, fieldError } =
    useFormErrors<VariantDetailsValues>(setError, VARIANT_FORM_FIELDS);
  const label = variantLabel(product, variant) ?? variant.sku;
  const id = `variant-${variant.id}`;

  const submit = handleSubmit(async (values) => {
    clearFormError();
    setIsSaved(false);
    try {
      const saved = await update.mutateAsync({
        productId: product.id,
        variantId: variant.id,
        ...toVariantBody(values),
      });
      const latest = saved.variants.find((item) => item.id === variant.id) ?? variant;
      reset(toVariantDetailsValues(latest));
      setIsSaved(true);
    } catch (error) {
      showApiError(error);
    }
  });

  return (
    <form
      aria-label={label}
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-3 rounded-lg border border-border p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">{label}</span>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            aria-describedby={`${id}-active-hint`}
            {...register('isActive')}
          />
          {t('isActive')}
        </label>
      </div>
      <p id={`${id}-active-hint`} className="text-sm text-muted-foreground">
        {t('isActiveHint')}
      </p>
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      <div className="grid gap-3 md:grid-cols-5">
        <FormField
          id={`${id}-sku`}
          label={form('sku')}
          autoCapitalize="characters"
          error={fieldError(errors.sku, SKU_MAX_LENGTH)}
          {...register('sku')}
        />
        {isPhysical ? (
          <>
            <FormField
              id={`${id}-weight`}
              label={form('weight')}
              inputMode="numeric"
              error={fieldError(errors.weightG, MAX_WEIGHT_G)}
              {...register('weightG')}
            />
            {DIMENSIONS.map((dimension) => (
              <FormField
                key={dimension}
                id={`${id}-${dimension}`}
                label={form(dimension)}
                inputMode="numeric"
                error={fieldError(errors[dimension], MAX_DIMENSION_CM)}
                {...register(dimension)}
              />
            ))}
          </>
        ) : null}
      </div>
      <div className="flex items-center justify-end gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {isSaved ? t('saved') : null}
        </p>
        <Button type="submit" size="sm" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? t('saving') : t('save')}
        </Button>
      </div>
    </form>
  );
}
