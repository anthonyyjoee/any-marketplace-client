import { z } from 'zod';

import { requiredText } from '@/features/admin-shell';
import { toIndonesianE164 } from '@/features/checkout';
import { formatPhone } from '@/lib/format';

import {
  EMAIL_MAX_LENGTH,
  SENDER_NAME_FORBIDDEN,
  SOCIAL_LINK_MAX_LENGTH,
  STORE_ADDRESS_MAX_LENGTH,
  STORE_NAME_MAX_LENGTH,
} from './admin-settings.constants';
import type { AdminStoreSettings, StoreSettingsInput } from './settings.api';

/* Mirrors the API's store settings body. Messages are keys under `admin.form.validation`. */

const email = z.string().trim().max(EMAIL_MAX_LENGTH, 'tooLong').pipe(z.email('email'));
const optionalEmail = z
  .string()
  .trim()
  .max(EMAIL_MAX_LENGTH, 'tooLong')
  .refine((value) => value === '' || z.email().safeParse(value).success, 'email');

/** A full https link to a profile, as the API takes it; empty hides the network. */
const socialLink = z
  .string()
  .trim()
  .max(SOCIAL_LINK_MAX_LENGTH, 'tooLong')
  .refine(
    (value) =>
      value === '' ||
      z.url({ protocol: /^https$/, hostname: z.regexes.domain }).safeParse(value).success,
    'socialLinkFormat',
  );

export const storeFormSchema = z.object({
  profile: z.object({
    name: requiredText(STORE_NAME_MAX_LENGTH),
    email,
    /** Optional; when given, an Indonesian number typed any common way. */
    whatsapp: z
      .string()
      .trim()
      .refine((value) => value === '' || toIndonesianE164(value) !== null, 'phone'),
    address: requiredText(STORE_ADDRESS_MAX_LENGTH),
  }),
  social: z.object({
    instagram: socialLink,
    tiktok: socialLink,
    facebook: socialLink,
    youtube: socialLink,
  }),
  emailSender: z.object({
    name: requiredText(STORE_NAME_MAX_LENGTH).refine(
      (name) => !SENDER_NAME_FORBIDDEN.test(name),
      'senderNameFormat',
    ),
    replyTo: optionalEmail,
  }),
});

export type StoreFormValues = z.input<typeof storeFormSchema>;

/** The fields an API error can point at, as `body.<path>`. */
export const STORE_FORM_FIELDS = [
  'profile.name',
  'profile.email',
  'profile.whatsapp',
  'profile.address',
  'social.instagram',
  'social.tiktok',
  'social.facebook',
  'social.youtube',
  'emailSender.name',
  'emailSender.replyTo',
] as const;

export function toStoreFormValues({
  profile,
  social,
  emailSender,
}: AdminStoreSettings): StoreFormValues {
  return {
    profile: { ...profile, whatsapp: profile.whatsapp ? formatPhone(profile.whatsapp) : '' },
    social: {
      instagram: social.instagram ?? '',
      tiktok: social.tiktok ?? '',
      facebook: social.facebook ?? '',
      youtube: social.youtube ?? '',
    },
    emailSender: { name: emailSender.name, replyTo: emailSender.replyTo ?? '' },
  };
}

/** What the API takes: E.164 for WhatsApp, and null for what was left empty. */
export function toStoreBody({
  profile,
  social,
  emailSender,
}: z.output<typeof storeFormSchema>): StoreSettingsInput {
  return {
    profile: { ...profile, whatsapp: profile.whatsapp ? toIndonesianE164(profile.whatsapp) : null },
    social: {
      instagram: social.instagram || null,
      tiktok: social.tiktok || null,
      facebook: social.facebook || null,
      youtube: social.youtube || null,
    },
    emailSender: { name: emailSender.name, replyTo: emailSender.replyTo || null },
  };
}
