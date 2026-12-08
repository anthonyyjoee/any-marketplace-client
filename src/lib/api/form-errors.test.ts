import { describe, expect, it } from 'vitest';

import { ApiError } from './api-error';
import { toFormErrors } from './form-errors';

function validationError(paths: string[]): ApiError {
  return new ApiError(400, {
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Request is invalid',
      details: paths.map((path) => ({ path, message: 'Invalid' })),
    },
  });
}

describe('toFormErrors', () => {
  it('maps body issues to the matching fields', () => {
    expect(toFormErrors(validationError(['body.name', 'body.address.city']))).toEqual({
      fields: { name: 'errors.invalidField', 'address.city': 'errors.invalidField' },
    });
  });

  it('adds a form error for issues outside the body', () => {
    expect(toFormErrors(validationError(['body.name', 'query.page']))).toEqual({
      fields: { name: 'errors.invalidField' },
      form: 'errors.VALIDATION_ERROR',
    });
  });

  it('reports other API errors on the whole form', () => {
    const error = new ApiError(429, { error: { code: 'RATE_LIMITED', message: 'Slow down' } });

    expect(toFormErrors(error)).toEqual({ fields: {}, form: 'errors.RATE_LIMITED' });
  });

  it('reports a VALIDATION_ERROR without usable details on the whole form', () => {
    const error = new ApiError(400, { error: { code: 'VALIDATION_ERROR', message: 'Bad JSON' } });

    expect(toFormErrors(error)).toEqual({ fields: {}, form: 'errors.VALIDATION_ERROR' });
  });

  it('shows a taken slug or SKU next to the field that holds it', () => {
    const error = new ApiError(409, {
      error: {
        code: 'SLUG_TAKEN',
        message: 'Another category uses this slug',
        details: [{ path: 'body.slug.en', message: 'Already used by another category' }],
      },
    });

    expect(toFormErrors(error)).toEqual({ fields: { 'slug.en': 'errors.SLUG_TAKEN' } });
  });

  it('reports a taken slug on the whole form when the API cannot say which one', () => {
    const error = new ApiError(409, { error: { code: 'SLUG_TAKEN', message: 'Just taken' } });

    expect(toFormErrors(error)).toEqual({ fields: {}, form: 'errors.SLUG_TAKEN' });
  });
});
