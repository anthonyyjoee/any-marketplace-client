'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';

import { signOutToLogin } from '../session';

/** Ends the admin's session and goes back to the admin sign-in. */
export function SignOutButton() {
  const t = useTranslations('admin.shell');
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    await signOutToLogin(router);
  }

  return (
    <Button variant="ghost" size="sm" disabled={isSigningOut} onClick={() => void handleSignOut()}>
      <LogOut aria-hidden />
      {t('signOut')}
    </Button>
  );
}
