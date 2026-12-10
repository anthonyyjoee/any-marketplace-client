'use client';

import { useTranslations } from 'next-intl';
import type { FieldError } from 'react-hook-form';

import type { CheckoutValidationKey } from '../schemas';

/** Translates a checkout field's zod message key. */
export function useValidationMessage() {
  const t = useTranslations('checkout.validation');
  return (error: FieldError | undefined): string | undefined =>
    error?.message ? t(error.message as CheckoutValidationKey) : undefined;
}
