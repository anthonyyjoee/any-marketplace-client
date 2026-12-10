'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { Controller, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FormAlert } from '@/components/ui/form-alert';
import { FormField } from '@/components/ui/form-field';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DestinationSearch, useValidationMessage } from '@/features/checkout';
import { errorMessageKey } from '@/lib/api/error-messages';

import type { Address } from '../account.types';
import { addressSchema, toAddressRequest, toAddressValues } from '../address-form';
import { useSaveAddress } from '../hooks/useAddresses';

type AddressFormDialogProps = {
  /** The address to change; none to add one. */
  address?: Address;
  onClose: () => void;
};

const FORM_ID = 'address-form';

/** Adds or changes a saved address. */
export function AddressFormDialog({ address, onClose }: AddressFormDialogProps) {
  const t = useTranslations('account.addresses');
  const shipping = useTranslations('checkout.shipping');
  const messages = useTranslations();
  const message = useValidationMessage();
  const save = useSaveAddress();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(addressSchema), defaultValues: toAddressValues(address) });

  const submit = handleSubmit(async (values) => {
    const body = toAddressRequest(values);
    if (!body) return;
    const { isDefault, ...fields } = body;
    // Only making it the default can be asked for; another address takes it away.
    const makeDefault = isDefault && !address?.isDefault;
    try {
      await save.mutateAsync(
        address
          ? { id: address.id, body: { ...fields, ...(makeDefault && { isDefault: true }) } }
          : { body },
      );
      onClose();
    } catch {
      // The error shows above the form.
    }
  });

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent closeLabel={t('close')} className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{address ? t('editTitle') : t('addTitle')}</DialogTitle>
        </DialogHeader>
        <form
          id={FORM_ID}
          noValidate
          onSubmit={(event) => void submit(event)}
          className="flex flex-col gap-4"
        >
          {save.isError ? <FormAlert>{messages(errorMessageKey(save.error))}</FormAlert> : null}
          <FormField
            id="address-recipient"
            autoComplete="name"
            label={shipping('recipient')}
            error={message(errors.recipient)}
            {...register('recipient')}
          />
          <FormField
            id="address-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            label={shipping('phone')}
            error={message(errors.phone)}
            {...register('phone')}
          />
          <Controller
            control={control}
            name="destination"
            render={({ field, fieldState }) => (
              <DestinationSearch
                id="address-destination"
                value={field.value}
                onChange={field.onChange}
                error={message(fieldState.error)}
              />
            )}
          />
          <div className="flex flex-col gap-2">
            <Label htmlFor="address-line">{shipping('line')}</Label>
            <Textarea
              id="address-line"
              autoComplete="street-address"
              aria-invalid={errors.line ? true : undefined}
              {...register('line')}
            />
            {errors.line ? (
              <p className="text-sm text-destructive">{message(errors.line)}</p>
            ) : null}
          </div>
          {address?.isDefault ? null : (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="accent-primary" {...register('isDefault')} />
              {t('makeDefault')}
            </label>
          )}
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t('cancel')}</Button>
          </DialogClose>
          <Button type="submit" form={FORM_ID} disabled={isSubmitting}>
            {isSubmitting ? t('saving') : t('save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
