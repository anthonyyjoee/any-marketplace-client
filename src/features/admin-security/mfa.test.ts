import { AuthApiError } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';

import { codeSchema } from './code-form';
import { mfaErrorKey } from './mfa';

describe('mfaErrorKey', () => {
  it('tells a wrong code from a sign-in method that is off', () => {
    expect(mfaErrorKey(new AuthApiError('bad', 422, 'mfa_verification_failed'))).toBe(
      'codeInvalid',
    );
    expect(mfaErrorKey(new AuthApiError('off', 422, 'mfa_totp_enroll_not_enabled'))).toBe(
      'notEnabled',
    );
    expect(mfaErrorKey(new AuthApiError('?', 500, 'unexpected_failure'))).toBe('generic');
    expect(mfaErrorKey(new Error('network'))).toBe('generic');
  });
});

describe('codeSchema', () => {
  it('takes six digits, with spaces copied along dropped', () => {
    expect(codeSchema.parse({ code: '123 456' })).toEqual({ code: '123456' });
    expect(codeSchema.safeParse({ code: '12345' }).success).toBe(false);
    expect(codeSchema.safeParse({ code: 'abcdef' }).success).toBe(false);
  });
});
