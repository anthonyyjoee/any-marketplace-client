'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { FormField } from '@/components/ui/form-field';

import { codeSchema } from '../code-form';
import type { CodeValues } from '../code-form';
import { mfaErrorKey } from '../mfa';

type CodeFormProps = {
  submitLabel: string;
  /** Resolves once the code is accepted; a rejection is shown above the field. */
  onCode: (code: string) => Promise<void>;
};

/** Asks for the six-digit code from the authenticator app. */
export function CodeForm({ submitLabel, onCode }: CodeFormProps) {
  const t = useTranslations('admin.security');
  const [failure, setFailure] = useState<unknown>(null);
  const { register, handleSubmit, formState, resetField } = useForm<CodeValues>({
    resolver: zodResolver(codeSchema),
    defaultValues: { code: '' },
  });

  async function onSubmit(values: CodeValues) {
    setFailure(null);
    try {
      await onCode(codeSchema.parse(values).code);
    } catch (error) {
      setFailure(error);
      resetField('code');
    }
  }

  const fieldError = formState.errors.code?.message;
  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex flex-col gap-4"
    >
      {failure ? <FormAlert>{t(`errors.${mfaErrorKey(failure)}`)}</FormAlert> : null}
      <FormField
        id="mfa-code"
        label={t('code.label')}
        hint={t('code.hint')}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={7}
        error={fieldError ? t('code.invalid') : undefined}
        {...register('code')}
      />
      <Button type="submit" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? t('code.checking') : submitLabel}
      </Button>
    </form>
  );
}
