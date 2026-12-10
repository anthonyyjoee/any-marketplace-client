'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { ADMIN_HOME } from '@/config/admin';

import { listAuthenticators, verifyCode } from '../mfa';
import { CodeForm } from './CodeForm';

/** The second sign-in step: a code from the admin's authenticator app. */
export function TwoFactorChallenge() {
  const t = useTranslations('admin.security.verify');
  const router = useRouter();

  async function check(code: string) {
    const [authenticator] = await listAuthenticators();
    if (!authenticator) {
      // Removed from another session: nothing to check, so the panel decides what's next.
      router.replace(ADMIN_HOME);
      return;
    }
    await verifyCode(authenticator.id, code);
    router.replace(ADMIN_HOME);
    router.refresh();
  }

  return <CodeForm submitLabel={t('submit')} onCode={check} />;
}
