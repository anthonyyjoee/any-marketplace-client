import { z } from 'zod';

import type { ShippingDestination } from './checkout.api';
import { EMAIL_MAX_LENGTH, LINE_MAX_LENGTH, NAME_MAX_LENGTH } from './checkout.constants';
import { toIndonesianE164 } from './phone';

/* Mirrors the API's checkout body. Messages are keys under `checkout.validation`. */

export type CheckoutValidationKey =
  'required' | 'tooLong' | 'email' | 'phone' | 'destination' | 'rate';

export const requiredText = (max: number) =>
  z.string().trim().min(1, 'required').max(max, 'tooLong');

/** A phone number as typed; checked here and sent as E.164 (see toIndonesianE164). */
export const phoneField = z
  .string()
  .trim()
  .min(1, 'required')
  .refine((value) => toIndonesianE164(value) !== null, 'phone');

export const contactSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'required')
    .max(EMAIL_MAX_LENGTH, 'tooLong')
    .pipe(z.email('email')),
  name: requiredText(NAME_MAX_LENGTH),
  phone: phoneField,
});

export type ContactValues = z.input<typeof contactSchema>;

export const shippingSchema = z.object({
  recipient: requiredText(NAME_MAX_LENGTH),
  phone: phoneField,
  line: requiredText(LINE_MAX_LENGTH),
  destination: z
    .custom<ShippingDestination | null>()
    .refine((value) => value != null, 'destination'),
  /** The chosen rate as `courier:service`. */
  rate: z.string().min(1, 'rate'),
});

export type ShippingValues = z.input<typeof shippingSchema>;

/** A rate's key in the form: `courier:service`. */
export function rateKey(rate: { courier: string; service: string }): string {
  return `${rate.courier}:${rate.service}`;
}
