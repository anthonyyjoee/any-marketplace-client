import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type StepStatus = 'current' | 'done' | 'upcoming';

type StepSectionProps = {
  id: string;
  number: number;
  title: string;
  status: StepStatus;
  /** What was entered, shown once the step is done. */
  summary?: ReactNode;
  onEdit?: () => void;
  children?: ReactNode;
};

/** One step of checkout: its form while current, what was entered once done. */
export function StepSection({
  id,
  number,
  title,
  status,
  summary,
  onEdit,
  children,
}: StepSectionProps) {
  const t = useTranslations('checkout.steps');
  const headingId = `${id}-heading`;
  return (
    <section
      aria-labelledby={headingId}
      aria-current={status === 'current' ? 'step' : undefined}
      className={cn(
        'flex flex-col gap-4 rounded-lg border border-border p-6',
        status === 'upcoming' && 'text-muted-foreground',
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id={headingId} className="flex items-center gap-3 text-lg">
          <span
            aria-hidden
            className={cn(
              'flex size-7 items-center justify-center rounded-full border text-sm',
              status === 'upcoming'
                ? 'border-border'
                : 'border-primary bg-primary text-primary-foreground',
            )}
          >
            {number}
          </span>
          <span className="sr-only">{t('stepLabel', { number })}</span>
          {title}
        </h2>
        {status === 'done' && onEdit ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onEdit}
            aria-label={t('editLabel', { step: title })}
          >
            {t('edit')}
          </Button>
        ) : null}
      </div>
      {status === 'current' ? children : null}
      {status === 'done' ? <div className="text-sm">{summary}</div> : null}
    </section>
  );
}
