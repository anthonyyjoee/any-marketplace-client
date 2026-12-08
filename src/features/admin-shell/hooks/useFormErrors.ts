'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { FieldError, FieldValues, Path, UseFormSetError } from 'react-hook-form';

import { errorMessageKey } from '@/lib/api/error-messages';
import type { ErrorMessageKey } from '@/lib/api/error-messages';
import { toFormErrors } from '@/lib/api/form-errors';

/** Messages admin form schemas use, as keys under `admin.form.validation`. */
export type AdminValidationKey =
  'required' | 'tooLong' | 'slugFormat' | 'wholeNumber' | 'tooLarge' | 'compareAtTooLow';

/** Marks a field error that came from the API and is already translated. */
const API_ERROR_TYPE = 'api';

/**
 * Error messages for an admin form: zod's keys and the API's errors, translated. `fields` are the
 * form's paths an API error may name (`body.slug.id` → `slug.id`); an error on any other field is
 * shown on the whole form.
 */
export function useFormErrors<Values extends FieldValues>(
  setError: UseFormSetError<Values>,
  fields: readonly Path<Values>[],
) {
  const t = useTranslations();
  const [formErrorKey, setFormErrorKey] = useState<ErrorMessageKey | null>(null);

  function showApiError(error: unknown) {
    const { fields: fieldKeys, form } = toFormErrors(error);
    let hasOtherField = false;
    for (const [name, key] of Object.entries(fieldKeys)) {
      const field = fields.find((path) => path === name);
      if (field) setError(field, { type: API_ERROR_TYPE, message: t(key) });
      else hasOtherField = true;
    }
    setFormErrorKey(form ?? (hasOtherField ? errorMessageKey(error) : null));
  }

  return {
    formError: formErrorKey ? t(formErrorKey) : null,
    clearFormError: () => setFormErrorKey(null),
    showApiError,
    /** Shows an already translated message from the API's answer next to a field. */
    showFieldError: (field: Path<Values>, message: string) =>
      setError(field, { type: API_ERROR_TYPE, message }),
    /** The message for one field; `max` fills in `tooLong` and `tooLarge`. */
    fieldError: (error: FieldError | undefined, max?: number): string | undefined => {
      if (!error?.message) return undefined;
      if (error.type === API_ERROR_TYPE) return error.message;
      return t(`admin.form.validation.${error.message as AdminValidationKey}`, { max: max ?? 0 });
    },
  };
}
