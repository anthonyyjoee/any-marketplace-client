import type { ReactNode } from 'react';

import { fontVariables } from '@/theme/fonts';

import { Monitoring } from './Monitoring';

type RootDocumentProps = { lang: string; children: ReactNode };

/**
 * The <html> and <body> shared by every root layout (store, developer pages, admin).
 *
 * Browser extensions add attributes to these two elements before React loads (a focus-visible
 * polyfill's `data-js-focus-visible`, Grammarly's `data-gr-ext-installed`), so their attributes
 * aren't compared when hydrating. This covers only the two elements' own attributes: a mismatch
 * inside the page is still reported.
 *
 * It also starts browser error reporting, so every area of the site is covered.
 */
export function RootDocument({ lang, children }: RootDocumentProps) {
  return (
    <html lang={lang} className={fontVariables} suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <Monitoring />
        {children}
      </body>
    </html>
  );
}
