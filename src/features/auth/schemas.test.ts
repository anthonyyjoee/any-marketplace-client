import { describe, expect, it } from 'vitest';

import { loginSchema, registerSchema, resetPasswordSchema } from './schemas';

function messages(result: { success: boolean; error?: { issues: { message: string }[] } }) {
  return result.error?.issues.map((issue) => issue.message) ?? [];
}

describe('auth schemas', () => {
  it('accepts a valid login and trims the email', () => {
    const result = loginSchema.safeParse({ email: ' sari@example.com ', password: 'x' });
    expect(result.data?.email).toBe('sari@example.com');
  });

  it('returns message keys, not English text', () => {
    expect(messages(loginSchema.safeParse({ email: '', password: '' }))).toEqual([
      'required',
      'required',
    ]);
    expect(messages(loginSchema.safeParse({ email: 'nope', password: 'x' }))).toEqual([
      'emailInvalid',
    ]);
  });

  it('requires 8+ character passwords on sign-up', () => {
    const result = registerSchema.safeParse({
      name: 'Sari',
      email: 'sari@example.com',
      password: 'short',
      consent: true,
    });
    expect(messages(result)).toEqual(['passwordTooShort']);
  });

  it('requires consent on sign-up', () => {
    const result = registerSchema.safeParse({
      name: 'Sari',
      email: 'sari@example.com',
      password: 'longenough',
      consent: false,
    });
    expect(messages(result)).toEqual(['consentRequired']);
  });

  it('flags mismatched passwords on the confirm field', () => {
    const result = resetPasswordSchema.safeParse({
      password: 'longenough',
      confirmPassword: 'different',
    });
    expect(result.error?.issues[0]).toMatchObject({
      message: 'passwordsDontMatch',
      path: ['confirmPassword'],
    });
  });
});
