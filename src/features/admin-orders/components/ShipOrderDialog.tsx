'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FormAlert } from '@/components/ui/form-alert';
import { FormField } from '@/components/ui/form-field';
import { SelectField } from '@/components/ui/select-field';
import { useShippingSettings } from '@/features/admin-settings';
import { useFormErrors } from '@/features/admin-shell';

import {
  COURIER_SERVICE_MAX_LENGTH,
  FLAT_RATE_COURIER,
  TRACKING_NO_MAX_LENGTH,
} from '../admin-orders.constants';
import { useShipOrder } from '../hooks/useOrderMutations';
import type { AdminOrder } from '../orders.api';
import { EMPTY_SHIP_FORM, SHIP_FORM_FIELDS, shipFormSchema, toShipBody } from '../ship-form';
import type { ShipFormValues } from '../ship-form';

type ShipOrderDialogProps = { order: AdminOrder; onClose: () => void };

const FORM_ID = 'ship-order-form';

/** Hands the order to the courier (SHP-3): its tracking number, and the courier if it changed. */
export function ShipOrderDialog({ order, onClose }: ShipOrderDialogProps) {
  const t = useTranslations('admin.orders.detail.ship');
  const common = useTranslations('admin.form');
  const ship = useShipOrder(order.number);
  const couriers = useShippingSettings().data?.availableCouriers ?? [];
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(shipFormSchema), defaultValues: EMPTY_SHIP_FORM });
  const { formError, clearFormError, showApiError, fieldError } = useFormErrors<ShipFormValues>(
    setError,
    SHIP_FORM_FIELDS,
  );
  const otherCourier = useWatch({ control, name: 'courier' });
  const chosen = order.shipping?.courier;
  const chosenLabel =
    chosen === FLAT_RATE_COURIER
      ? t('flatRate')
      : [chosen?.toUpperCase(), order.shipping?.service].filter(Boolean).join(' ');

  const submit = handleSubmit(async (values) => {
    clearFormError();
    try {
      await ship.mutateAsync(toShipBody(values));
      onClose();
    } catch (error) {
      showApiError(error);
    }
  });

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent closeLabel={common('close')}>
        <DialogHeader>
          <DialogTitle>{t('title', { number: order.number })}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>
        <form
          id={FORM_ID}
          noValidate
          onSubmit={(event) => void submit(event)}
          className="flex flex-col gap-4"
        >
          {formError ? <FormAlert>{formError}</FormAlert> : null}
          <FormField
            id="ship-tracking-no"
            label={t('trackingNo')}
            autoComplete="off"
            maxLength={TRACKING_NO_MAX_LENGTH}
            error={fieldError(errors.trackingNo, TRACKING_NO_MAX_LENGTH)}
            {...register('trackingNo')}
          />
          <SelectField
            id="ship-courier"
            label={t('courier')}
            error={fieldError(errors.courier)}
            {...register('courier')}
          >
            <option value="">{t('asChosen', { courier: chosenLabel || '—' })}</option>
            {couriers.map((courier) => (
              <option key={courier.code} value={courier.code}>
                {courier.name}
              </option>
            ))}
          </SelectField>
          {otherCourier ? (
            <FormField
              id="ship-service"
              label={t('service')}
              hint={t('serviceHint')}
              maxLength={COURIER_SERVICE_MAX_LENGTH}
              error={fieldError(errors.service, COURIER_SERVICE_MAX_LENGTH)}
              {...register('service')}
            />
          ) : null}
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{common('cancel')}</Button>
          </DialogClose>
          <Button type="submit" form={FORM_ID} disabled={isSubmitting}>
            {isSubmitting ? t('shipping') : t('confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
