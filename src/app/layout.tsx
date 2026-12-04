import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { brand } from '@/config/brand';
import { env } from '@/env';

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

/**
 * Passes children through: each area renders its own <html> with the right lang
 * ([locale]/layout.tsx for the store, dev/layout.tsx, and later admin/layout.tsx).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
