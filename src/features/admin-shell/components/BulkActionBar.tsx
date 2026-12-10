'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

type BulkActionBarProps = {
  count: number;
  onClear: () => void;
  /** The buttons for what can be done to the ticked rows. */
  children: ReactNode;
};

/** Above a table while rows are ticked: how many, the actions for them, and a way to untick. */
export function BulkActionBar({ count, onClear, children }: BulkActionBarProps) {
  const t = useTranslations('admin.table.bulk');
  if (count === 0) return null;
  return (
    <div
      role="region"
      aria-label={t('label')}
      className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-muted px-3 py-2 text-sm"
    >
      <span className="font-medium">{t('selected', { count })}</span>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
      <Button variant="ghost" size="sm" className="ms-auto" onClick={onClear}>
        {t('clear')}
      </Button>
    </div>
  );
}
