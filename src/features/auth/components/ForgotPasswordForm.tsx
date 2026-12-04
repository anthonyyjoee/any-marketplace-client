'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { FormField } from '@/components/ui/form-field';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

import { forgotPasswordSchema } from '../schemas';
import type { ForgotPasswordValues } from '../schemas';
import { callbackUrl, useAuthFormText } from '../use-auth-form';

type ForgotPasswordFormProps = { resetPath: string };

export function ForgotPasswordForm({ resetPath }: ForgotPasswordFormProps) {
  const { t, formError, clearError, showError, fieldError } = useAuthFormText();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  async function onSubmit({ email }: ForgotPasswordValues) {
    clearError();
    const { error } = await getSupabaseBrowserClient().auth.resetPasswordForEmail(email, {
      redirectTo: callbackUrl(resetPath),
    });
    if (error) {
      showError(error);
      return;
    }
    // Same answer whether or not the account exists, so the form can't be used to find accounts.
    setSentTo(email);
  }

  if (sentTo) {
    return <FormAlert variant="success">{t('forgotPassword.sent', { email: sentTo })}</FormAlert>;
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex flex-col gap-4"
    >
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      <FormField
        id="email"
        type="email"
        autoComplete="email"
        label={t('fields.email')}
        error={fieldError(formState.errors.email)}
        {...register('email')}
      />
      <Button type="submit" disabled={formState.isSubmitting}>
        {t('forgotPassword.submit')}
      </Button>
    </form>
  );
}
