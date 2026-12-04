import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { RootDocument } from '@/components/layout/RootDocument';
import { env } from '@/env';

// Presets are scoped by [data-theme], so loading them all here doesn't affect the real theme.
import '@/theme/presets/default.css';
import '@/theme/presets/warm.css';
import '@/theme/presets/minimal.css';
import '@/theme/presets/bold.css';

// Rendered per request so the production check uses the runtime environment, not the build's.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Theme preview',
  robots: { index: false, follow: false },
};

/** Developer pages: available locally and on staging, a 404 in production. */
export default function DevLayout({ children }: { children: ReactNode }) {
  if (env.APP_ENV === 'production') notFound();
  return <RootDocument lang="en">{children}</RootDocument>;
}
