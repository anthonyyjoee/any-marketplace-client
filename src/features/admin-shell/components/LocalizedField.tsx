'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { routing } from '@/i18n/routing';
import { cn } from '@/lib/utils';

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

/**
 * One text in both languages (the API's `{ id, en }`): one input at a time, with a tab per
 * language. A tab is marked when its language has an error, and the field turns to that language
 * when errors appear and the one shown has none.
 */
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
  const withErrors = routing.locales.filter((locale) => errors[locale]);
  const [active, setActive] = useState<Locale>(() =>
    errors[routing.defaultLocale]
      ? routing.defaultLocale
      : (withErrors[0] ?? routing.defaultLocale),
  );
  const [seenErrors, setSeenErrors] = useState(withErrors.join());
  if (withErrors.join() !== seenErrors) {
    setSeenErrors(withErrors.join());
    const [first] = withErrors;
    if (first && !errors[active]) setActive(first);
  }

  const tabId = (locale: Locale) => `${id}-${locale}-tab`;
  function moveWithArrows(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const count = routing.locales.length;
    const next = routing.locales[(routing.locales.indexOf(active) + step + count) % count];
    if (!next) return;
    setActive(next);
    document.getElementById(tabId(next))?.focus();
  }

  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={hint ? hintId : undefined}>
      <legend className="text-sm font-medium">{label}</legend>
      <div
        role="tablist"
        aria-label={t('languages', { field: label })}
        className="inline-flex w-fit gap-1 rounded-md border border-border p-0.5"
      >
        {routing.locales.map((locale) => {
          const isActive = locale === active;
          const hasError = Boolean(errors[locale]);
          return (
            <button
              key={locale}
              type="button"
              role="tab"
              id={tabId(locale)}
              aria-selected={isActive}
              aria-controls={`${id}-${locale}-panel`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActive(locale)}
              onKeyDown={moveWithArrows}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium',
                isActive
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:text-foreground',
                hasError && 'text-destructive',
              )}
            >
              {languages(locale)}
              {hasError ? (
                <>
                  <span aria-hidden className="size-1.5 rounded-full bg-destructive" />{' '}
                  <span className="sr-only">{t('languageHasError')}</span>
                </>
              ) : null}
            </button>
          );
        })}
      </div>
      {hint ? (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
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
          <div
            key={locale}
            role="tabpanel"
            id={`${inputId}-panel`}
            aria-labelledby={tabId(locale)}
            hidden={locale !== active}
            className="flex flex-col gap-1"
          >
            {multiline ? <Textarea {...control} /> : <Input {...control} />}
            {error ? (
              <p id={errorId} className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </div>
        );
      })}
    </fieldset>
  );
}
