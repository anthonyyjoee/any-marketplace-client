'use client';

import { useTranslations } from 'next-intl';
import type { UseFormRegisterReturn } from 'react-hook-form';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { routing } from '@/i18n/routing';

type Locale = (typeof routing.locales)[number];

type LocalizedFieldProps = {
  /** Base id; the inputs get `<id>-id` and `<id>-en`. */
  id: string;
  /** Already translated, like `errors` and `hint`. */
  label: string;
  /** react-hook-form's `register('name.id')` and `register('name.en')`. */
  inputs: Record<Locale, UseFormRegisterReturn>;
  errors?: Partial<Record<Locale, string>>;
  hint?: string;
  multiline?: boolean;
};

/** One text in both languages (the API's `{ id, en }`): a group with one input per language. */
export function LocalizedField({
  id,
  label,
  inputs,
  errors = {},
  hint,
  multiline = false,
}: LocalizedFieldProps) {
  const t = useTranslations('admin.form');
  const languages = useTranslations('languageSwitcher');
  const hintId = `${id}-hint`;

  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={hint ? hintId : undefined}>
      <legend className="text-sm font-medium">{label}</legend>
      {hint ? (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      <div className="grid gap-3 md:grid-cols-2">
        {routing.locales.map((locale) => {
          const inputId = `${id}-${locale}`;
          const errorId = `${inputId}-error`;
          const error = errors[locale];
          const control = {
            id: inputId,
            lang: locale,
            'aria-label': t('localizedInput', { field: label, language: languages(locale) }),
            'aria-invalid': error ? true : undefined,
            'aria-describedby': error ? errorId : undefined,
            ...inputs[locale],
          };
          return (
            <div key={locale} className="flex flex-col gap-1">
              <Label htmlFor={inputId} className="text-xs text-muted-foreground">
                {languages(locale)}
              </Label>
              {multiline ? <Textarea {...control} /> : <Input {...control} />}
              {error ? (
                <p id={errorId} className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
