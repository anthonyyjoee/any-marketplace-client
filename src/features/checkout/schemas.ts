import { z } from 'zod';

import { EMAIL_MAX_LENGTH, NAME_MAX_LENGTH } from './checkout.constants';
import { toIndonesianE164 } from './phone';

/* Mirrors the API's checkout body. Messages are keys under `checkout.validation`. */

export type CheckoutValidationKey = 'required' | 'tooLong' | 'email' | 'phone';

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
