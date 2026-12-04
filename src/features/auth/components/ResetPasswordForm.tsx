'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { FormField } from '@/components/ui/form-field';
import { Link } from '@/i18n/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

import { resetPasswordSchema } from '../schemas';
import type { ResetPasswordValues } from '../schemas';
import { useAuthFormText } from '../use-auth-form';

/** Shown after the reset link signed the user in (through /auth/callback). */
export function ResetPasswordForm() {
  const { t, formError, clearError, showError, fieldError } = useAuthFormText();
  const [isDone, setIsDone] = useState(false);
  const { register, handleSubmit, formState } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  async function onSubmit({ password }: ResetPasswordValues) {
    clearError();
    const { error } = await getSupabaseBrowserClient().auth.updateUser({ password });
    if (error) {
      showError(error);
      return;
    }
    setIsDone(true);
  }

  if (isDone) {
    return (
      <div className="flex flex-col gap-4">
        <FormAlert variant="success">{t('resetPassword.done')}</FormAlert>
        <Button asChild>
          <Link href="/">{t('resetPassword.continue')}</Link>
        </Button>
      </div>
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
        id="password"
        type="password"
        autoComplete="new-password"
        label={t('fields.newPassword')}
        error={fieldError(formState.errors.password)}
        {...register('password')}
      />
      <FormField
        id="confirmPassword"
        type="password"
        autoComplete="new-password"
        label={t('fields.confirmPassword')}
        error={fieldError(formState.errors.confirmPassword)}
        {...register('confirmPassword')}
      />
      <Button type="submit" disabled={formState.isSubmitting}>
        {t('resetPassword.submit')}
      </Button>
    </form>
  );
}
