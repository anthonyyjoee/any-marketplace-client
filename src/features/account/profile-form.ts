import { z } from 'zod';

import { toIndonesianE164 } from '@/features/checkout';
import type { Profile } from '@/features/checkout';
import { formatPhone } from '@/lib/format';

import type { UpdateProfileRequest } from './account.types';

const NAME_MAX_LENGTH = 100;

/* Mirrors the API's profile body; messages are keys under `checkout.validation`. */
export const profileSchema = z.object({
  name: z.string().trim().max(NAME_MAX_LENGTH, 'tooLong'),
  /** Optional; when given, an Indonesian number. */
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || toIndonesianE164(value) !== null, 'phone'),
  locale: z.enum(['id', 'en']),
});

export type ProfileValues = z.input<typeof profileSchema>;

export function toProfileValues(profile: Profile): ProfileValues {
  return {
    name: profile.name ?? '',
    phone: profile.phone ? formatPhone(profile.phone) : '',
    locale: profile.locale,
  };
}

/** What the API takes: an empty name or phone clears it. */
export function toProfileRequest(values: ProfileValues): UpdateProfileRequest {
  const name = values.name.trim();
  const phone = values.phone.trim();
  return {
    name: name || null,
    phone: phone ? toIndonesianE164(phone) : null,
    locale: values.locale,
  };
}
