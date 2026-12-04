import type { ComponentProps } from 'react';

import { Input } from './input';
import { Label } from './label';

type FormFieldProps = ComponentProps<'input'> & {
  id: string;
  label: string;
  /** Already translated; shown under the input and announced with it. */
  error?: string;
};

/** A labelled input with its error message wired up for screen readers. */
export function FormField({ id, label, error, ...inputProps }: FormFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error ? (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
