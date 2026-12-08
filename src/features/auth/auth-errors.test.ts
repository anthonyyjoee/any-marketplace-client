import { AuthApiError, AuthSessionMissingError } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';

import { authErrorKey } from './auth-errors';

describe('authErrorKey', () => {
  it('maps Supabase error codes to message keys', () => {
    expect(authErrorKey(new AuthApiError('bad', 400, 'invalid_credentials'))).toBe(
      'invalidCredentials',
    );
    expect(authErrorKey(new AuthApiError('exists', 422, 'user_already_exists'))).toBe('userExists');
    expect(authErrorKey(new AuthApiError('slow down', 429, 'over_email_send_rate_limit'))).toBe(
      'rateLimited',
    );
  });

  it('treats a missing session as an invalid or expired link', () => {
    expect(authErrorKey(new AuthSessionMissingError())).toBe('linkInvalid');
  });

  it('falls back to generic for unknown codes and other errors', () => {
    expect(authErrorKey(new AuthApiError('?', 500, 'unexpected_failure'))).toBe('generic');
    expect(authErrorKey(new Error('network'))).toBe('generic');
  });
});
