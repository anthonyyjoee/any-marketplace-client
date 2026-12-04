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

type RegisterFormProps = { next: string };

export function RegisterForm({ next }: RegisterFormProps) {
  const router = useRouter();
  const locale = useLocale();
  const { t, formError, clearError, showError, fieldError } = useAuthFormText();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  async function onSubmit({ name, email, password }: RegisterValues) {
    clearError();
    const { data, error } = await getSupabaseBrowserClient().auth.signUp({
      email,
      password,
      // The server's sign-up trigger copies these into the profile.
      options: { data: { name, locale }, emailRedirectTo: callbackUrl(next) },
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
      <Button type="submit" disabled={formState.isSubmitting}>
        {t('register.submit')}
      </Button>
    </form>
  );
}
