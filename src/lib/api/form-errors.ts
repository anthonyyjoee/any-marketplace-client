import { ApiError } from './api-error';
import type { ApiErrorCode } from './api-error';
import { errorMessageKey } from './error-messages';
import type { ErrorMessageKey } from './error-messages';

/** Codes whose details name the body fields at fault, and the message shown next to each one. */
const FIELD_MESSAGES = {
  VALIDATION_ERROR: 'errors.invalidField',
  SLUG_TAKEN: 'errors.SLUG_TAKEN',
  SKU_TAKEN: 'errors.SKU_TAKEN',
} as const satisfies Partial<Record<ApiErrorCode, string>>;

type FieldCode = keyof typeof FIELD_MESSAGES;
export type FieldMessageKey = (typeof FIELD_MESSAGES)[FieldCode];

export type FormErrors = {
  /** Field name (as in the form's zod schema) → message key, from the error's details. */
  fields: Record<string, FieldMessageKey>;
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

function isFieldCode(code: ApiErrorCode): code is FieldCode {
  return Object.hasOwn(FIELD_MESSAGES, code);
}

const BODY_PREFIX = 'body.';

/**
 * Turns a failed submit into form errors: issues on `body.<field>` in a VALIDATION_ERROR,
 * SLUG_TAKEN or SKU_TAKEN become field errors (with react-hook-form:
 * `setError(field, { message: t(key) })`), anything else a form error. Messages are translation
 * keys; the API's English text is never shown.
 */
export function toFormErrors(error: unknown): FormErrors {
  if (
    !(error instanceof ApiError) ||
    !isFieldCode(error.code) ||
    !isValidationIssues(error.details)
  ) {
    return { fields: {}, form: errorMessageKey(error) };
  }

  const message = FIELD_MESSAGES[error.code];
  const fields: FormErrors['fields'] = {};
  let unmatched = false;
  for (const { path } of error.details) {
    if (path.startsWith(BODY_PREFIX)) fields[path.slice(BODY_PREFIX.length)] = message;
    else unmatched = true;
  }
  return unmatched || Object.keys(fields).length === 0
    ? { fields, form: errorMessageKey(error) }
    : { fields };
}
