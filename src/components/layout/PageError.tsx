'use client';

import NextLink from 'next/link';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { reportError } from '@/lib/monitoring';

type PageErrorProps = {
  /** What went wrong; reported to error monitoring, never shown. */
  error: unknown;
  /** Renders the page again, fetching its data anew. */
  retry: () => void;
  /** `store` links home in the page's language; `admin` links to the dashboard. */
  area?: 'store' | 'admin';
};

/** What a page shows when it fails to render: an apology, "Try again" and a way out. */
export function PageError({ error, retry, area = 'store' }: PageErrorProps) {
  const t = useTranslations('common.error');
  useEffect(() => {
    reportError(error);
  }, [error]);
  return (
    <div
      role="alert"
      className="mx-auto flex w-full max-w-xl flex-col items-start gap-4 px-4 py-16"
    >
      <h1 className="font-heading text-2xl font-semibold">{t('title')}</h1>
      <p className="text-muted-foreground">{t('body')}</p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={retry}>{t('retry')}</Button>
        <Button variant="outline" asChild>
          {area === 'admin' ? (
            <NextLink href="/admin">{t('dashboard')}</NextLink>
          ) : (
            <Link href="/">{t('home')}</Link>
          )}
        </Button>
      </div>
    </div>
  );
}
