import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';

import { QueryProvider } from '@/components/layout/QueryProvider';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { CartLink, CartSessionSync } from '@/features/cart';
import { getStoreProfile } from '@/features/store-profile/server';
import type { Locale } from '@/i18n/routing';

const MAIN_ID = 'main';

type StoreLayoutProps = { children: ReactNode; params: Promise<{ locale: string }> };

/** Every store page: header, the page, footer and the WhatsApp button, with the store's details. */
export default async function StoreLayout({ children, params }: StoreLayoutProps) {
  // Layouts render apart from their pages, so each one sets the locale to stay static.
  setRequestLocale((await params).locale as Locale);
  const t = await getTranslations('common');
  const profile = await getStoreProfile();

  return (
    <QueryProvider>
      <CartSessionSync />
      <a
        href={`#${MAIN_ID}`}
        className="sr-only rounded-md bg-background px-3 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50"
      >
        {t('skipToContent')}
      </a>
      <div className="flex min-h-screen flex-col bg-background">
        <SiteHeader cart={<CartLink />} />
        <main id={MAIN_ID} className="flex-1">
          {children}
        </main>
        <SiteFooter profile={profile} />
      </div>
      <WhatsAppButton profile={profile} />
    </QueryProvider>
  );
}
