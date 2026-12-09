'use client';

import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';

import { Input } from '@/components/ui/input';
import { useFieldError } from '@/features/admin-shell';

import { ROW_FIELD_MAX, SHIPPING_FIELDS } from '../variant-rows';
import type { VariantTableValues } from '../variant-rows';

type SharedShippingProps = { rowCount: number };

/**
 * One weight and size for every variant, which is how most products ship. Switching it off copies
 * them into each row, to be changed per variant; switching it on starts from the first row's.
 */
export function SharedShipping({ rowCount }: SharedShippingProps) {
  const t = useTranslations('admin.products.variants');
  const fieldError = useFieldError();
  const {
    register,
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext<VariantTableValues>();
  const sameShipping = useWatch<VariantTableValues, 'sameShipping'>({ name: 'sameShipping' });

  const toggle = register('sameShipping', {
    onChange: () => {
      if (getValues('sameShipping')) {
        for (const field of SHIPPING_FIELDS) {
          setValue(`shared.${field}`, getValues(`variants.0.${field}`) ?? '');
        }
        return;
      }
      for (const field of SHIPPING_FIELDS) {
        const value = getValues(`shared.${field}`);
        for (let row = 0; row < rowCount; row += 1) {
          setValue(`variants.${row}.${field}`, value, { shouldDirty: true });
        }
      }
    },
  });

  return (
    <fieldset className="flex flex-col gap-3 rounded-lg border border-border p-4">
      <legend className="px-1 text-sm font-medium">{t('shipping.title')}</legend>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="size-4 accent-primary" {...toggle} />
        {t('shipping.same')}
      </label>
      <p className="text-sm text-muted-foreground">{t('shipping.hint')}</p>
      {sameShipping ? (
        <div className="flex flex-wrap items-start gap-3">
          {SHIPPING_FIELDS.map((field) => {
            const error = fieldError(errors.shared?.[field], ROW_FIELD_MAX[field]);
            const inputId = `shared-${field}`;
            const errorId = `${inputId}-error`;
            return (
              <div key={field} className="flex flex-col gap-1 text-sm">
                <label htmlFor={inputId} className="text-xs text-muted-foreground">
                  {t(`columns.${field}`)}
                </label>
                <Input
                  id={inputId}
                  inputMode="numeric"
                  className="w-32"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? errorId : undefined}
                  {...register(`shared.${field}`)}
                />
                {error ? (
                  <p id={errorId} className="text-xs text-destructive">
                    {error}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
    </fieldset>
  );
}
