import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { brand } from '@/config/brand';
import { env } from '@/env';
import { fontVariables } from '@/theme/fonts';

import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: { default: brand.name, template: brand.seo.titleTemplate },
  description: brand.description.id,
  applicationName: brand.name,
  icons: { icon: brand.assets.favicon, apple: brand.assets.icon },
  openGraph: { siteName: brand.name, images: [brand.assets.ogImage] },
};

export const viewport: Viewport = {
  themeColor: brand.themeColor,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={fontVariables}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
