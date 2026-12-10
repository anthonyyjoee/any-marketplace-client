import { z } from 'zod';

import { optionalText, requiredText, wholeNumber } from '@/features/admin-shell';

import {
  REFUND_METHODS,
  REFUND_REASON_MAX_LENGTH,
  TRANSFER_REF_MAX_LENGTH,
} from './admin-orders.constants';
import type { RefundOrderBody } from './orders.api';

/* Mirrors the API's refund body. Messages are keys under `admin.form.validation`. */
export function refundFormSchema(refundable: number) {
  return z.object({
    method: z.enum(REFUND_METHODS),
    amount: wholeNumber(refundable, { positive: true }),
    reason: requiredText(REFUND_REASON_MAX_LENGTH),
    transferRef: optionalText(TRANSFER_REF_MAX_LENGTH),
  });
}

type RefundFormSchema = ReturnType<typeof refundFormSchema>;
export type RefundFormValues = z.input<RefundFormSchema>;

/** The fields an API error can point at, as `body.<path>`. */
export const REFUND_FORM_FIELDS = ['method', 'amount', 'reason', 'transferRef'] as const;

/** Starts with everything left to refund, back the way the customer paid. */
export function toRefundFormValues(refundable: number): RefundFormValues {
  return { method: 'provider', amount: String(refundable), reason: '', transferRef: '' };
}

/** The body; a transfer reference only for a bank transfer, which is the only one that has one. */
export function toRefundBody({
  method,
  amount,
  reason,
  transferRef,
}: z.output<RefundFormSchema>): RefundOrderBody {
  return {
    method,
    amount,
    reason,
    ...(method === 'manual_bank_transfer' && transferRef && { transferRef }),
  };
}
