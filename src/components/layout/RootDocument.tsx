import type { ReactNode } from 'react';

import { fontVariables } from '@/theme/fonts';

type RootDocumentProps = { lang: string; children: ReactNode };

/** The <html> and <body> shared by every root layout (store, developer pages, admin). */
export function RootDocument({ lang, children }: RootDocumentProps) {
  return (
    <html lang={lang} className={fontVariables}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
