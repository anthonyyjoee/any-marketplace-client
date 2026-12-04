'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { FieldError } from 'react-hook-form';

import { authErrorKey } from './auth-errors';
import type { AuthErrorKey } from './auth-errors';
import type { ValidationKey } from './schemas';

/** Translation helpers shared by the auth forms. */
export function useAuthFormText(initialError: AuthErrorKey | null = null) {
  const t = useTranslations('auth');
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(initialError);

  return {
    t,
    formError: errorKey ? t(`errors.${errorKey}`) : null,
    clearError: () => setErrorKey(null),
    showError: (error: unknown) => setErrorKey(authErrorKey(error)),
    fieldError: (error: FieldError | undefined) =>
      error?.message ? t(`validation.${error.message as ValidationKey}`) : undefined,
  };
}

/** Absolute URL of the auth callback, which finishes email links and Google sign-in. */
export function callbackUrl(next: string): string {
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
}
