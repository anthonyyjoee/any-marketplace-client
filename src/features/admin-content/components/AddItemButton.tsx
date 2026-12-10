'use client';

import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';

type AddItemButtonProps = {
  /** Already translated, e.g. "Add question". */
  label: string;
  count: number;
  max: number;
  onAdd: () => void;
};

/** Adds an entry to a list, until the list holds as many as the API takes. */
export function AddItemButton({ label, count, max, onAdd }: AddItemButtonProps) {
  const t = useTranslations('admin.content.list');
  return (
    <div className="flex items-center gap-3">
      <Button type="button" variant="outline" size="sm" disabled={count >= max} onClick={onAdd}>
        <Plus aria-hidden />
        {label}
      </Button>
      <span className="text-sm text-muted-foreground">{t('count', { count, max })}</span>
    </div>
  );
}
