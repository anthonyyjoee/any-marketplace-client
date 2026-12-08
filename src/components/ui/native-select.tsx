import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** The browser's own select, styled like an input: accessible and light for short option lists. */
export function NativeSelect({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'flex h-control w-full min-w-0 rounded-md border border-input bg-background px-3 text-base outline-ring transition-colors duration-fast focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive md:text-sm',
        className,
      )}
      {...props}
    />
  );
}
