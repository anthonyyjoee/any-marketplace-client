'use client';

import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

type ItemCardProps = {
  /** Already translated, e.g. "FAQ 2". */
  title: string;
  index: number;
  count: number;
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
  children: ReactNode;
};

/** One entry of a list on the page, with buttons to move it and to remove it. */
export function ItemCard({ title, index, count, onMove, onRemove, children }: ItemCardProps) {
  const t = useTranslations('admin.content.list');
  const titleId = useId();
  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className="flex flex-col gap-3 rounded-md border border-border p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 id={titleId} className="text-sm font-medium">
          {title}
        </h3>
        <div className="flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t('moveUp', { item: title })}
            disabled={index === 0}
            onClick={() => onMove(index, index - 1)}
          >
            <ArrowUp aria-hidden />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t('moveDown', { item: title })}
            disabled={index === count - 1}
            onClick={() => onMove(index, index + 1)}
          >
            <ArrowDown aria-hidden />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t('remove', { item: title })}
            onClick={() => onRemove(index)}
          >
            <Trash2 aria-hidden />
          </Button>
        </div>
      </div>
      {children}
    </div>
  );
}
