import { z } from 'zod';

import { optionalText } from '@/features/admin-shell';

import {
  COURIER_SERVICE_MAX_LENGTH,
  TRACKING_NO_MAX_LENGTH,
  TRACKING_NO_PATTERN,
} from './admin-orders.constants';
import type { ShipOrderBody } from './orders.api';

/* Mirrors the API's ship body. Messages are keys under `admin.form.validation`. */
export const shipFormSchema = z.object({
  trackingNo: z
    .string()
    .trim()
    .min(1, 'required')
    .max(TRACKING_NO_MAX_LENGTH, 'tooLong')
    .regex(TRACKING_NO_PATTERN, 'trackingNoFormat'),
  /** Empty keeps the courier chosen at checkout. */
  courier: z.string(),
  service: optionalText(COURIER_SERVICE_MAX_LENGTH),
});

export type ShipFormValues = z.input<typeof shipFormSchema>;

/** The fields an API error can point at, as `body.<path>`. */
export const SHIP_FORM_FIELDS = ['trackingNo', 'courier', 'service'] as const;

export const EMPTY_SHIP_FORM: ShipFormValues = { trackingNo: '', courier: '', service: '' };

/** The body: a courier and service only when the parcel went another way than chosen. */
export function toShipBody({
  trackingNo,
  courier,
  service,
}: z.output<typeof shipFormSchema>): ShipOrderBody {
  return { trackingNo, ...(courier && { courier }), ...(courier && service && { service }) };
}
