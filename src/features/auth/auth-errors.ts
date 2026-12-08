import { isAuthError, isAuthSessionMissingError } from '@supabase/supabase-js';

export type AuthErrorKey =
  | 'invalidCredentials'
  | 'emailNotConfirmed'
  | 'userExists'
  | 'weakPassword'
  | 'samePassword'
  | 'rateLimited'
  | 'linkInvalid'
  | 'generic';

const BY_CODE: Record<string, AuthErrorKey> = {
  invalid_credentials: 'invalidCredentials',
  email_not_confirmed: 'emailNotConfirmed',
  user_already_exists: 'userExists',
  email_exists: 'userExists',
  weak_password: 'weakPassword',
  same_password: 'samePassword',
  over_email_send_rate_limit: 'rateLimited',
  over_request_rate_limit: 'rateLimited',
  session_not_found: 'linkInvalid',
  session_expired: 'linkInvalid',
  otp_expired: 'linkInvalid',
  bad_code_verifier: 'linkInvalid',
};

/** The `auth.errors` message key for a Supabase Auth error; Supabase's English text is never shown. */
export function authErrorKey(error: unknown): AuthErrorKey {
  // Raised by the client itself, without a code: the reset page was opened without a valid link.
  if (isAuthSessionMissingError(error)) return 'linkInvalid';
  if (isAuthError(error) && error.code) return BY_CODE[error.code] ?? 'generic';
  return 'generic';
}
