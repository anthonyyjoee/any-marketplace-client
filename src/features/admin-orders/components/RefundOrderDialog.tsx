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
import { useFormErrors } from '@/features/admin-shell';
import { formatRupiah } from '@/lib/format';

import {
  REFUND_METHODS,
  REFUND_REASON_MAX_LENGTH,
  TRANSFER_REF_MAX_LENGTH,
} from '../admin-orders.constants';
import { useRefundOrder } from '../hooks/useOrderMutations';
import type { AdminOrder } from '../orders.api';
import {
  REFUND_FORM_FIELDS,
  refundFormSchema,
  toRefundBody,
  toRefundFormValues,
} from '../refund-form';
import type { RefundFormValues } from '../refund-form';

type RefundOrderDialogProps = { order: AdminOrder; onClose: () => void };

const FORM_ID = 'refund-order-form';

/**
 * Gives all or part of the payment back through the payment provider, or records a refund the
 * store already paid by bank transfer (for virtual accounts and retail outlets).
 */
export function RefundOrderDialog({ order, onClose }: RefundOrderDialogProps) {
  const t = useTranslations('admin.orders.detail.refund');
  const common = useTranslations('admin.form');
  const refund = useRefundOrder(order.number);
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(refundFormSchema(order.refundable)),
    defaultValues: toRefundFormValues(order.refundable),
  });
  const { formError, clearFormError, showApiError, fieldError } = useFormErrors<RefundFormValues>(
    setError,
    REFUND_FORM_FIELDS,
  );
  const method = useWatch({ control, name: 'method' });

  const submit = handleSubmit(async (values) => {
    clearFormError();
    try {
      await refund.mutateAsync(toRefundBody(values));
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
          <DialogDescription>
            {t('description', { refundable: formatRupiah(order.refundable) })}
          </DialogDescription>
        </DialogHeader>
        <form
          id={FORM_ID}
          noValidate
          onSubmit={(event) => void submit(event)}
          className="flex flex-col gap-4"
        >
          {formError ? <FormAlert>{formError}</FormAlert> : null}
          <SelectField
            id="refund-method"
            label={t('method')}
            hint={t(`methodHints.${method}`, { method: order.payment?.method ?? '—' })}
            error={fieldError(errors.method)}
            {...register('method')}
          >
            {REFUND_METHODS.map((value) => (
              <option key={value} value={value}>
                {t(`methods.${value}`)}
              </option>
            ))}
          </SelectField>
          <FormField
            id="refund-amount"
            label={t('amount')}
            inputMode="numeric"
            error={fieldError(errors.amount, order.refundable)}
            {...register('amount')}
          />
          <FormField
            id="refund-reason"
            label={t('reason')}
            maxLength={REFUND_REASON_MAX_LENGTH}
            error={fieldError(errors.reason, REFUND_REASON_MAX_LENGTH)}
            {...register('reason')}
          />
          {method === 'manual_bank_transfer' ? (
            <FormField
              id="refund-transfer-ref"
              label={t('transferRef')}
              hint={t('transferRefHint')}
              maxLength={TRANSFER_REF_MAX_LENGTH}
              error={fieldError(errors.transferRef, TRANSFER_REF_MAX_LENGTH)}
              {...register('transferRef')}
            />
          ) : null}
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{common('cancel')}</Button>
          </DialogClose>
          <Button type="submit" form={FORM_ID} variant="destructive" disabled={isSubmitting}>
            {isSubmitting ? t('saving') : t(`confirm.${method}`)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
