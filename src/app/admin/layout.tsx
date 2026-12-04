import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';

import { RootDocument } from '@/components/layout/RootDocument';
import { ADMIN_LOCALE } from '@/features/admin-auth';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s | Admin' },
  robots: { index: false, follow: false },
};

/** Root of the admin area: its own <html>, never indexed, rendered per request (it reads cookies). */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  setRequestLocale(ADMIN_LOCALE);
  return (
    <RootDocument lang={ADMIN_LOCALE}>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </RootDocument>
  );
}
