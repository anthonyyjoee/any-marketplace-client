'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

import { callbackUrl } from '../use-auth-form';
import { LegalLink } from './LegalLink';

/**
 * "Continue with Google", a note that continuing accepts the terms and privacy policy (a Google
 * sign-up has no checkbox), and an "or" divider; rendered only when NEXT_PUBLIC_AUTH_GOOGLE is on. */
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
      <p className="text-xs text-muted-foreground">
        {t.rich('consent', {
          terms: (chunks) => <LegalLink href="/terms">{chunks}</LegalLink>,
          privacy: (chunks) => <LegalLink href="/privacy">{chunks}</LegalLink>,
        })}
      </p>
      <p className="flex items-center gap-3 text-xs text-muted-foreground uppercase before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        {t('or')}
      </p>
    </div>
  );
}
