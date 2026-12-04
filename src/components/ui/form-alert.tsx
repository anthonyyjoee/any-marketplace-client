import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

type FormAlertProps = ComponentProps<'p'> & { variant?: 'error' | 'success' };

/** A message about the whole form (a failed sign-in, an email sent), read out when it appears. */
export function FormAlert({ variant = 'error', className, ...props }: FormAlertProps) {
  return (
    <p
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'rounded-md border px-3 py-2 text-sm',
        variant === 'error'
          ? 'border-destructive bg-background text-destructive'
          : 'border-border bg-muted text-foreground',
        className,
      )}
      {...props}
    />
  );
}
