'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { FormField } from '@/components/ui/form-field';
import { FormSection, useFormErrors } from '@/features/admin-shell';
import { DestinationSearch } from '@/features/checkout';

import { FLAT_RATE_ZONES, MAX_COURIERS, MAX_FLAT_RATE } from '../admin-settings.constants';
import { useSaveShippingSettings } from '../hooks/useShippingSettings';
import type { AdminShippingSettings } from '../settings.api';
import {
  SHIPPING_FORM_FIELDS,
  shippingFormSchema,
  toOrigin,
  toShippingBody,
  toShippingFormValues,
} from '../shipping-form';

type ShippingSettingsFormProps = { settings: AdminShippingSettings };

/** Edits where parcels leave from, the couriers on offer and the flat rates per zone. */
export function ShippingSettingsForm({ settings }: ShippingSettingsFormProps) {
  const t = useTranslations('admin.shippingSettings');
  const save = useSaveShippingSettings();
  const [isSaved, setIsSaved] = useState(false);
  const couriersErrorId = useId();
  const form = useForm({
    resolver: zodResolver(shippingFormSchema),
    defaultValues: toShippingFormValues(settings),
  });
  const { formError, clearFormError, showApiError, fieldError } = useFormErrors(
    form.setError,
    SHIPPING_FORM_FIELDS,
  );
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    clearFormError();
    setIsSaved(false);
    try {
      const saved = await save.mutateAsync(toShippingBody(values, settings.availableCouriers));
      form.reset(toShippingFormValues(saved));
      setIsSaved(true);
    } catch (error) {
      showApiError(error);
    }
  });

  const couriersError = fieldError(errors.couriers, MAX_COURIERS);

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-6">
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      <FormSection title={t('origin.title')} description={t('origin.description')}>
        <Controller
          control={form.control}
          name="origin"
          render={({ field, fieldState }) => (
            <div className="flex flex-col gap-2">
              <DestinationSearch
                id="shipping-origin"
                label={t('origin.label')}
                hint={t('origin.hint')}
                value={field.value}
                onChange={(destination) => field.onChange(destination && toOrigin(destination))}
                error={fieldError(fieldState.error)}
              />
              {field.value ? null : (
                <p className="text-sm text-muted-foreground">{t('origin.missing')}</p>
              )}
            </div>
          )}
        />
      </FormSection>
      <FormSection
        title={t('couriers.title')}
        description={t('couriers.description', { max: MAX_COURIERS })}
      >
        <fieldset
          aria-describedby={couriersError ? couriersErrorId : undefined}
          className="flex flex-col gap-3"
        >
          <legend className="sr-only">{t('couriers.label')}</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {settings.availableCouriers.map((courier) => (
              <label
                key={courier.code}
                className="flex cursor-pointer items-center gap-3 rounded-md border border-border px-3 py-2 text-sm has-checked:border-primary"
              >
                <input
                  type="checkbox"
                  value={courier.code}
                  className="accent-primary"
                  {...form.register('couriers')}
                />
                {courier.name}
              </label>
            ))}
          </div>
          {couriersError ? (
            <p id={couriersErrorId} className="text-sm text-destructive">
              {couriersError}
            </p>
          ) : null}
        </fieldset>
      </FormSection>
      <FormSection title={t('flatRates.title')} description={t('flatRates.description')}>
        <div className="grid gap-4 sm:grid-cols-3">
          {FLAT_RATE_ZONES.map((zone) => (
            <FormField
              key={zone}
              id={`flat-rate-${zone}`}
              label={t(`flatRates.${zone}`)}
              hint={t('flatRates.hint')}
              inputMode="numeric"
              error={fieldError(errors.flatRates?.[zone], MAX_FLAT_RATE)}
              {...form.register(`flatRates.${zone}`)}
            />
          ))}
        </div>
      </FormSection>
      <div className="flex items-center justify-end gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {isSaved ? t('saved') : null}
        </p>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t('saving') : t('save')}
        </Button>
      </div>
    </form>
  );
}
