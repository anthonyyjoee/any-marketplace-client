import { describe, expect, it } from 'vitest';

import en from '../../../messages/en.json';
import id from '../../../messages/id.json';
import { ApiError } from './api-error';
import { errorMessageKey } from './error-messages';

function apiError(code: string, status = 400): ApiError {
  return new ApiError(status, { error: { code, message: 'English text' } });
}

describe('errorMessageKey', () => {
  it('maps an API error to its code key', () => {
    expect(errorMessageKey(apiError('NOT_FOUND', 404))).toBe('errors.NOT_FOUND');
  });

  it('falls back to INTERNAL_ERROR for a code this build does not know', () => {
    expect(errorMessageKey(apiError('BRAND_NEW_CODE', 409))).toBe('errors.INTERNAL_ERROR');
  });

  it('reports a failed fetch as a network error', () => {
    expect(errorMessageKey(new TypeError('fetch failed'))).toBe('errors.NETWORK_ERROR');
  });

  it('treats anything else as INTERNAL_ERROR', () => {
    expect(errorMessageKey(new Error('boom'))).toBe('errors.INTERNAL_ERROR');
  });

  it.each([
    ['id', id],
    ['en', en],
  ])('has every key it can return in %s.json', (_locale, messages) => {
    const errors: Record<string, string> = messages.errors;
    const keys = ['VALIDATION_ERROR', 'BRAND_NEW_CODE', 'NETWORK_ERROR'].map((code) =>
      errorMessageKey(code === 'NETWORK_ERROR' ? new TypeError() : apiError(code)),
    );

    for (const key of keys) expect(errors[key.replace('errors.', '')]).toBeTruthy();
  });
});
