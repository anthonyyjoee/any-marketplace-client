import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { AccountNav } from '@/features/account';

/** Every account page: the section navigation beside the page. */
export default async function AccountLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations('account');
  return (
    <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-12">
      <p className="text-sm text-muted-foreground">{t('title')}</p>
      <div className="grid gap-8 md:grid-cols-4">
        <AccountNav />
        <div className="flex flex-col gap-6 md:col-span-3">{children}</div>
      </div>
    </div>
  );
}
