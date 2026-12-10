import { z } from 'zod';

/*
 * Form schemas. Error messages are keys under `auth.validation` in messages/*.json; the form
 * translates them. Password rules match Supabase Auth (8+ characters).
 */

export const PASSWORD_MIN_LENGTH = 8;

const email = z.string().trim().min(1, 'required').pipe(z.email('emailInvalid'));
const newPassword = z.string().min(PASSWORD_MIN_LENGTH, 'passwordTooShort');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'required'),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'required').max(100, 'nameTooLong'),
  email,
  password: newPassword,
  /** The terms and privacy policy must be accepted (UU PDP); when is kept in the sign-up metadata. */
  consent: z.boolean().refine((accepted) => accepted, 'consentRequired'),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ password: newPassword, confirmPassword: z.string().min(1, 'required') })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'passwordsDontMatch',
    path: ['confirmPassword'],
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

export type ValidationKey =
  | 'required'
  | 'emailInvalid'
  | 'passwordTooShort'
  | 'passwordsDontMatch'
  | 'nameTooLong'
  | 'consentRequired';
