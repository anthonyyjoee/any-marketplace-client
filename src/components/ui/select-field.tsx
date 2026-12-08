import type { ComponentProps } from 'react';

import { Label } from './label';
import { NativeSelect } from './native-select';

type SelectFieldProps = ComponentProps<'select'> & {
  id: string;
  label: string;
  /** Already translated, like `error`; shown under the select and announced with it. */
  hint?: string;
  error?: string;
};

/** A labelled select (pass its `<option>`s as children) with its hint and error wired up. */
export function SelectField({
  id,
  label,
  hint,
  error,
  children,
  ...selectProps
}: SelectFieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ');
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...selectProps}
      >
        {children}
      </NativeSelect>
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
