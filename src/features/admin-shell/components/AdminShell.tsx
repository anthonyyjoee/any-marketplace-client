import Link from 'next/link';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { ADMIN_HOME } from '@/config/admin';
import { brand } from '@/config/brand';

import { AdminLanguageSwitcher } from './AdminLanguageSwitcher';
import { AdminNav } from './AdminNav';
import { AdminQueryProvider } from './AdminQueryProvider';
import { SignOutButton } from './SignOutButton';

const MAIN_ID = 'admin-main';

type AdminShellProps = {
  /** Who is signed in, shown in the header. */
  userLabel: string;
  children: ReactNode;
};

/** The frame of every admin page: header with language and sign-out, the sections, the page. */
export function AdminShell({ userLabel, children }: AdminShellProps) {
  const t = useTranslations('admin.shell');

  return (
    <AdminQueryProvider>
      <a
        href={`#${MAIN_ID}`}
        className="sr-only rounded-md bg-background px-3 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        {t('skipToContent')}
      </a>
      <div className="flex min-h-screen flex-col bg-background">
        <header className="flex h-header items-center justify-between gap-4 border-b border-border px-4 print:hidden">
          <Link href={ADMIN_HOME} className="font-heading text-lg font-semibold">
            {brand.name}
          </Link>
          <div className="flex items-center gap-3">
            <AdminLanguageSwitcher />
            <span className="hidden text-sm text-muted-foreground sm:inline">{userLabel}</span>
            <SignOutButton />
          </div>
        </header>
        <div className="flex flex-1 flex-col md:flex-row">
          <aside className="border-b border-border md:w-56 md:shrink-0 md:border-r md:border-b-0 print:hidden">
            <AdminNav className="overflow-x-auto p-2 md:p-4" />
          </aside>
          <main id={MAIN_ID} className="min-w-0 flex-1 p-4 md:p-6 print:p-0">
            {children}
          </main>
        </div>
      </div>
    </AdminQueryProvider>
  );
}
