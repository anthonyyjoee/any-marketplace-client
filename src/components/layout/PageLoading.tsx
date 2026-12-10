'use client';

import { useTranslations } from 'next-intl';

import { Skeleton } from '@/components/ui/skeleton';

const CARDS = 6;

/**
 * Shown while a page loads, e.g. when the API is waking up: a heading, a line of text and a grid
 * of cards in grey, and "Loading…" for screen readers.
 */
export function PageLoading({ variant = 'page' }: { variant?: 'page' | 'panel' }) {
  const t = useTranslations('common');
  return (
    <div
      role="status"
      className={
        variant === 'page'
          ? 'mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10'
          : 'flex flex-col gap-6'
      }
    >
      <span className="sr-only">{t('loading')}</span>
      <Skeleton className="h-9 w-2/3 max-w-sm" />
      <Skeleton className="h-4 w-full max-w-xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: CARDS }, (_, index) => (
          <Skeleton key={index} className="h-48" />
        ))}
      </div>
    </div>
  );
}
