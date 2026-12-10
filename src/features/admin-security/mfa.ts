import { isAuthError } from '@supabase/supabase-js';

import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

/** An authenticator app the admin has confirmed with a code. */
export type Authenticator = { id: string; addedAt: string };

/** What the admin scans (or types) to add the store to their authenticator app. */
export type Enrolment = { factorId: string; qrCode: string; secret: string };

export type MfaErrorKey = 'codeInvalid' | 'notEnabled' | 'generic';

const auth = () => getSupabaseBrowserClient().auth;

/** The confirmed authenticator apps, oldest first; apps added but never confirmed are left out. */
export async function listAuthenticators(): Promise<Authenticator[]> {
  const { data, error } = await auth().mfa.listFactors();
  if (error) throw error;
  return data.totp.map((factor) => ({ id: factor.id, addedAt: factor.created_at }));
}

/**
 * Starts adding an authenticator app. Any earlier attempt that was never confirmed is dropped
 * first, so it can't block this one.
 */
export async function startEnrolment(): Promise<Enrolment> {
  const { data: factors, error: listError } = await auth().mfa.listFactors();
  if (listError) throw listError;
  for (const factor of factors.all) {
    if (factor.factor_type === 'totp' && factor.status === 'unverified') {
      const { error } = await auth().mfa.unenroll({ factorId: factor.id });
      if (error) throw error;
    }
  }
  const { data, error } = await auth().mfa.enroll({ factorType: 'totp' });
  if (error) throw error;
  return { factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret };
}

/** Checks a code from the app; on success the session counts as two-step from now on. */
export async function verifyCode(factorId: string, code: string): Promise<void> {
  const { error } = await auth().mfa.challengeAndVerify({ factorId, code });
  if (error) throw error;
}

/** Removes an authenticator app; sign-in goes back to the password alone. */
export async function removeAuthenticator(factorId: string): Promise<void> {
  const { error } = await auth().mfa.unenroll({ factorId });
  if (error) throw error;
}

/** The `admin.security.errors` key for a failure; Supabase's English text is never shown. */
export function mfaErrorKey(error: unknown): MfaErrorKey {
  if (!isAuthError(error)) return 'generic';
  if (error.code === 'mfa_verification_failed' || error.code === 'mfa_challenge_expired') {
    return 'codeInvalid';
  }
  if (error.code?.endsWith('_not_enabled')) return 'notEnabled';
  return 'generic';
}
