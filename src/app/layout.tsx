import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { fontVariables } from '@/theme/fonts';

import './globals.css';

export const metadata: Metadata = {
  title: 'Any Marketplace',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={fontVariables}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
