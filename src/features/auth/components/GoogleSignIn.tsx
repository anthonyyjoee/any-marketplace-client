'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

import { callbackUrl } from '../use-auth-form';

/** "Continue with Google" and an "or" divider; rendered only when NEXT_PUBLIC_AUTH_GOOGLE is on. */
export function GoogleSignIn({ next }: { next: string }) {
  const t = useTranslations('auth.google');

  async function signIn() {
    await getSupabaseBrowserClient().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: callbackUrl(next) },
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <Button type="button" variant="outline" onClick={() => void signIn()}>
        {t('continue')}
      </Button>
      <p className="flex items-center gap-3 text-xs text-muted-foreground uppercase before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        {t('or')}
      </p>
    </div>
  );
}
