'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { FormField } from '@/components/ui/form-field';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

import type { AuthErrorKey } from '../auth-errors';
import { loginSchema } from '../schemas';
import type { LoginValues } from '../schemas';
import { useAuthFormText } from '../use-auth-form';

type LoginFormProps = { next: string; initialError?: AuthErrorKey | null };

export function LoginForm({ next, initialError = null }: LoginFormProps) {
  const router = useRouter();
  const { t, formError, clearError, showError, fieldError } = useAuthFormText(initialError);
  const { register, handleSubmit, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: LoginValues) {
    clearError();
    const { error } = await getSupabaseBrowserClient().auth.signInWithPassword(values);
    if (error) {
      showError(error);
      return;
    }
    router.replace(next);
    router.refresh();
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
      <FormField
        id="password"
        type="password"
        autoComplete="current-password"
        label={t('fields.password')}
        error={fieldError(formState.errors.password)}
        {...register('password')}
      />
      <Button type="submit" disabled={formState.isSubmitting}>
        {t('login.submit')}
      </Button>
    </form>
  );
}
