import type { ComponentProps } from 'react';

import { Input } from './input';
import { Label } from './label';

type FormFieldProps = ComponentProps<'input'> & {
  id: string;
  label: string;
  /** Already translated, like `error`; shown under the input and announced with it. */
  hint?: string;
  error?: string;
};

/** A labelled input with its hint and error message wired up for screen readers. */
export function FormField({ id, label, hint, error, ...inputProps }: FormFieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ');
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...inputProps}
      />
      {hint ? (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
