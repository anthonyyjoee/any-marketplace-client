import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale } from 'next-intl/server';
import type { ReactNode } from 'react';

import { RootDocument } from '@/components/layout/RootDocument';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s | Admin' },
  robots: { index: false, follow: false },
};

/**
 * Root of the admin area: its own <html>, never indexed, rendered per request (it reads cookies,
 * the language among them).
 */
export default async function AdminRootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  return (
    <RootDocument lang={locale}>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </RootDocument>
  );
}
