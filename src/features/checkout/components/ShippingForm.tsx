'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

import type { SavedAddress } from '../checkout.api';
import { savedAddressValues } from '../checkout.defaults';
import type { ShippingChoice } from '../checkout.types';
import { useShippingRates } from '../hooks/useShipping';
import { useValidationMessage } from '../hooks/useValidationMessage';
import { toIndonesianE164 } from '../phone';
import { rateKey, shippingSchema } from '../schemas';
import type { ShippingValues } from '../schemas';
import { DestinationSearch } from './DestinationSearch';
import { RatePicker } from './RatePicker';
import { NEW_ADDRESS, SavedAddressPicker } from './SavedAddressPicker';

type ShippingFormProps = {
  defaultValues: ShippingValues;
  /** The cart's weight in grams, which the rates are for. */
  weightG: number;
  onSubmit: (choice: ShippingChoice) => void;
  /** The signed-in customer's address book; empty for a guest. */
  savedAddresses?: SavedAddress[];
  /** The saved address the form starts on, or NEW_ADDRESS. */
  initialAddressId?: string;
  /** What "new address" starts from: addressed to the contact. */
  newAddressValues: ShippingValues;
};

/** Where to ship and with which service (CHK-2). */
export function ShippingForm({
  defaultValues,
  weightG,
  onSubmit,
  savedAddresses = [],
  initialAddressId = NEW_ADDRESS,
  newAddressValues,
}: ShippingFormProps) {
  const t = useTranslations('checkout.shipping');
  const message = useValidationMessage();
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, dirtyFields },
  } = useForm({ resolver: zodResolver(shippingSchema), defaultValues });
  const [addressId, setAddressId] = useState(initialAddressId);
  const destination = useWatch({ control, name: 'destination' });
  const rates = useShippingRates(destination, weightG);

  function pickAddress(id: string) {
    setAddressId(id);
    const saved = savedAddresses.find((address) => address.id === id);
    reset(saved ? savedAddressValues(saved) : newAddressValues);
  }

  const submit = handleSubmit((values) => {
    const place = values.destination;
    const rate = rates.data?.rates.find((candidate) => rateKey(candidate) === values.rate);
    // The schema requires both; this narrows their types.
    if (!place || !rate) return;
    // Edited after picking, it is no longer the saved address.
    const { recipient, phone, line, destination: area } = dirtyFields;
    const isEdited = Boolean(recipient || phone || line || area);
    const saved = addressId !== NEW_ADDRESS && !isEdited ? addressId : undefined;
    onSubmit({
      ...(saved && { addressId: saved }),
      rate,
      place,
      shipping: {
        recipient: values.recipient,
        phone: toIndonesianE164(values.phone) ?? values.phone,
        line: values.line,
        destination: {
          id: place.id,
          province: place.province,
          city: place.city,
          district: place.district,
          subdistrict: place.subdistrict,
          postalCode: place.postalCode,
        },
        courier: rate.courier,
        service: rate.service,
      },
    });
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      {savedAddresses.length > 0 ? (
        <SavedAddressPicker addresses={savedAddresses} value={addressId} onChange={pickAddress} />
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          id="shipping-recipient"
          autoComplete="shipping name"
          label={t('recipient')}
          error={message(errors.recipient)}
          {...register('recipient')}
        />
        <FormField
          id="shipping-phone"
          type="tel"
          inputMode="tel"
          autoComplete="shipping tel"
          label={t('phone')}
          error={message(errors.phone)}
          {...register('phone')}
        />
      </div>
      <Controller
        control={control}
        name="destination"
        render={({ field, fieldState }) => (
          <DestinationSearch
            id="shipping-destination"
            value={field.value}
            onChange={(place) => {
              field.onChange(place);
              // A rate belongs to the area it was quoted for.
              setValue('rate', '');
            }}
            error={message(fieldState.error)}
          />
        )}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor="shipping-line">{t('line')}</Label>
        <Textarea
          id="shipping-line"
          autoComplete="shipping street-address"
          aria-invalid={errors.line ? true : undefined}
          aria-describedby="shipping-line-hint"
          {...register('line')}
        />
        <p id="shipping-line-hint" className="text-sm text-muted-foreground">
          {t('lineHint')}
        </p>
        {errors.line ? <p className="text-sm text-destructive">{message(errors.line)}</p> : null}
      </div>
      <Controller
        control={control}
        name="rate"
        render={({ field, fieldState }) => (
          <RatePicker
            destination={destination}
            weightG={weightG}
            value={field.value}
            onChange={field.onChange}
            error={message(fieldState.error)}
          />
        )}
      />
      <Button type="submit" className="self-start">
        {t('continue')}
      </Button>
    </form>
  );
}
