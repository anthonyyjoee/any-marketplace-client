'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { FormField } from '@/components/ui/form-field';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

import { registerSchema } from '../schemas';
import type { RegisterValues } from '../schemas';
import { callbackUrl, useAuthFormText } from '../use-auth-form';
import { LegalLink } from './LegalLink';

type RegisterFormProps = { next: string };

export function RegisterForm({ next }: RegisterFormProps) {
  const router = useRouter();
  const locale = useLocale();
  const { t, formError, clearError, showError, fieldError } = useAuthFormText();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', consent: false },
  });

  async function onSubmit({ name, email, password }: RegisterValues) {
    clearError();
    const { data, error } = await getSupabaseBrowserClient().auth.signUp({
      email,
      password,
      // The server's sign-up trigger copies name and locale into the profile; consentedAt records
      // when the terms and privacy policy were accepted, for the customer's data export.
      options: {
        data: { name, locale, consentedAt: new Date().toISOString() },
        emailRedirectTo: callbackUrl(next),
      },
    });
    if (error) {
      showError(error);
      return;
    }
    if (data.session) {
      // Email confirmation is off (local development): already signed in.
      router.replace(next);
      router.refresh();
      return;
    }
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <FormAlert variant="success">
        <strong className="block">{t('register.checkEmailTitle')}</strong>
        {t('register.checkEmailBody', { email: sentTo })}
      </FormAlert>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex flex-col gap-4"
    >
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      <FormField
        id="name"
        autoComplete="name"
        label={t('fields.name')}
        error={fieldError(formState.errors.name)}
        {...register('name')}
      />
      <FormField
        id="email"
        type="email"
        autoComplete="email"
        label={t('fields.email')}
        error={fieldError(formState.errors.email)}
        {...register('email')}
      />
      <FormField
        id="password"
        type="password"
        autoComplete="new-password"
        label={t('fields.password')}
        error={fieldError(formState.errors.password)}
        {...register('password')}
      />
      <div className="flex flex-col gap-1.5">
        <label className="flex items-start gap-2 text-sm">
          <input
            id="consent"
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 accent-primary"
            aria-invalid={formState.errors.consent ? true : undefined}
            aria-describedby={formState.errors.consent ? 'consent-error' : undefined}
            {...register('consent')}
          />
          <span>
            {t.rich('register.consent', {
              terms: (chunks) => <LegalLink href="/terms">{chunks}</LegalLink>,
              privacy: (chunks) => <LegalLink href="/privacy">{chunks}</LegalLink>,
            })}
          </span>
        </label>
        {formState.errors.consent ? (
          <p id="consent-error" className="text-sm text-destructive">
            {fieldError(formState.errors.consent)}
          </p>
        ) : null}
      </div>
      <Button type="submit" disabled={formState.isSubmitting}>
        {t('register.submit')}
      </Button>
    </form>
  );
}
