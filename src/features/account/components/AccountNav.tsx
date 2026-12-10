'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';
import { cn } from '@/lib/utils';

import { ACCOUNT_SECTIONS } from '../account.constants';

/** The account's sections and signing out. */
export function AccountNav() {
  const t = useTranslations('account.nav');
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  async function handleSignOut() {
    await getSupabaseBrowserClient().auth.signOut();
    queryClient.clear();
    router.replace('/');
    router.refresh();
  }

  return (
    <nav aria-label={t('label')} className="flex flex-col gap-1">
      <ul className="flex flex-wrap gap-1 md:flex-col">
        {ACCOUNT_SECTIONS.map(({ key, href }) => {
          const isCurrent = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(
                  'block rounded-md px-3 py-2 text-sm transition-colors duration-fast hover:bg-muted',
                  isCurrent && 'bg-muted font-medium',
                )}
              >
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
      <Button variant="ghost" size="sm" className="self-start" onClick={() => void handleSignOut()}>
        {t('signOut')}
      </Button>
    </nav>
  );
}
