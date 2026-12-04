import { ApiError } from './api-error';
import { errorMessageKey } from './error-messages';
import type { ErrorMessageKey } from './error-messages';

export type FormErrors = {
  /** Field name (as in the form's zod schema) → message key, from VALIDATION_ERROR details. */
  fields: Record<string, 'errors.invalidField'>;
  /** Message key for the whole form, when the error isn't about specific body fields. */
  form?: ErrorMessageKey;
};

type ValidationIssue = { path: string; message: string };

function isValidationIssue(issue: unknown): issue is ValidationIssue {
  return (
    typeof issue === 'object' && issue !== null && 'path' in issue && typeof issue.path === 'string'
  );
}

function isValidationIssues(details: unknown): details is ValidationIssue[] {
  return Array.isArray(details) && details.every(isValidationIssue);
}

const BODY_PREFIX = 'body.';

/**
 * Turns a failed submit into form errors: VALIDATION_ERROR issues on `body.<field>` become field
 * errors (with react-hook-form: `setError(field, { message: t(key) })`), anything else a form
 * error. Messages are translation keys; the API's English text is never shown.
 */
export function toFormErrors(error: unknown): FormErrors {
  if (
    !(error instanceof ApiError) ||
    error.code !== 'VALIDATION_ERROR' ||
    !isValidationIssues(error.details)
  ) {
    return { fields: {}, form: errorMessageKey(error) };
  }

  const fields: FormErrors['fields'] = {};
  let unmatched = false;
  for (const { path } of error.details) {
    if (path.startsWith(BODY_PREFIX))
      fields[path.slice(BODY_PREFIX.length)] = 'errors.invalidField';
    else unmatched = true;
  }
  return unmatched || Object.keys(fields).length === 0
    ? { fields, form: 'errors.VALIDATION_ERROR' }
    : { fields };
}
