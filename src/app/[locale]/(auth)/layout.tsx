import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { brand } from '@/config/brand';
import { Link } from '@/i18n/navigation';

/** Sign-in, sign-up and password pages: a narrow column with the store name and language links. */
export default async function AuthLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations('auth.layout');

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-6 px-4 py-section">
      <div className="flex items-center justify-between">
        <Link href="/" className="font-heading text-lg font-semibold" aria-label={t('backToStore')}>
          {brand.name}
        </Link>
        <LanguageSwitcher />
      </div>
      {children}
    </main>
  );
}
