import { z } from 'zod';

import {
  phoneField,
  requiredText,
  toIndonesianE164,
  toShippingDestination,
} from '@/features/checkout';
import type { ShippingDestination } from '@/features/checkout';
import { formatPhone } from '@/lib/format';

import type { Address, CreateAddressRequest } from './account.types';

/** The API's limits on an address. */
const RECIPIENT_MAX_LENGTH = 100;
const LINE_MAX_LENGTH = 300;

/* Mirrors the API's address body; messages are keys under `checkout.validation`. */
export const addressSchema = z.object({
  recipient: requiredText(RECIPIENT_MAX_LENGTH),
  phone: phoneField,
  line: requiredText(LINE_MAX_LENGTH),
  destination: z
    .custom<ShippingDestination | null>()
    .refine((value) => value != null, 'destination'),
  isDefault: z.boolean(),
});

export type AddressValues = z.input<typeof addressSchema>;

export function toAddressValues(address?: Address): AddressValues {
  if (!address) {
    return { recipient: '', phone: '', line: '', destination: null, isDefault: false };
  }
  return {
    recipient: address.recipient,
    phone: formatPhone(address.phone),
    line: address.line,
    destination: toShippingDestination(address.destination),
    isDefault: address.isDefault,
  };
}

/** The body the API takes; null when the area is missing (the schema stops that first). */
export function toAddressRequest(values: AddressValues): CreateAddressRequest | null {
  const place = values.destination;
  if (!place) return null;
  return {
    recipient: values.recipient.trim(),
    phone: toIndonesianE164(values.phone) ?? values.phone,
    line: values.line.trim(),
    destination: {
      id: place.id,
      province: place.province,
      city: place.city,
      district: place.district,
      subdistrict: place.subdistrict,
      postalCode: place.postalCode,
    },
    isDefault: values.isDefault,
  };
}
