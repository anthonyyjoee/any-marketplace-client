'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { FieldError, FieldValues, Path, UseFormSetError } from 'react-hook-form';

import { errorMessageKey } from '@/lib/api/error-messages';
import type { ErrorMessageKey } from '@/lib/api/error-messages';
import { toFormErrors } from '@/lib/api/form-errors';

/** Messages admin form schemas use, as keys under `admin.form.validation`. */
export type AdminValidationKey =
  | 'required'
  | 'tooLong'
  | 'slugFormat'
  | 'wholeNumber'
  | 'tooLarge'
  | 'compareAtTooLow'
  | 'atLeastOne'
  | 'tooMany'
  | 'trackingNoFormat'
  | 'email'
  | 'phone'
  | 'senderNameFormat'
  | 'linkFormat';

/** A field's error, or the one on an array or object field itself (whose `type` may be unset). */
type FieldMessage = Pick<FieldError, 'message'> & { type?: FieldError['type'] };

/** Marks a field error that came from the API and is already translated. */
const API_ERROR_TYPE = 'api';

/** Translates one field's error: a zod key, or a message already translated from the API. */
export function useFieldError() {
  const t = useTranslations('admin.form.validation');
  /** `max` fills in `tooLong` and `tooLarge`. An array field's own error counts, like `min(1)`. */
  return (error: FieldMessage | undefined, max?: number): string | undefined => {
    if (!error?.message) return undefined;
    if (error.type === API_ERROR_TYPE) return error.message;
    return t(error.message as AdminValidationKey, { max: max ?? 0 });
  };
}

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
  const fieldError = useFieldError();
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
    fieldError,
  };
}
