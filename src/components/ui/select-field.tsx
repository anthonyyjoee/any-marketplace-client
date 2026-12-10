'use client';

import type { ComponentProps } from 'react';
import { useController } from 'react-hook-form';
import type { Control, FieldValues, Path } from 'react-hook-form';

import { Label } from './label';
import { Select } from './select';

type SelectFieldProps = Omit<ComponentProps<typeof Select>, 'id' | 'aria-invalid'> & {
  id: string;
  label: string;
  /** Already translated, like `error`; shown under the select and announced with it. */
  hint?: string;
  error?: string;
};

/** A labelled select with its hint and error wired up. */
export function SelectField({ id, label, hint, error, ...selectProps }: SelectFieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ');
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...selectProps}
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

type FormSelectFieldProps<Values extends FieldValues> = Omit<
  SelectFieldProps,
  'name' | 'value' | 'defaultValue' | 'onValueChange' | 'onBlur' | 'ref'
> & {
  // Any context and output type: forms whose resolver turns strings into numbers bind here too.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<Values, any, any>;
  name: Path<Values>;
};

/** A `SelectField` bound to a react-hook-form field holding a string ('' for none). */
export function FormSelectField<Values extends FieldValues>({
  control,
  name,
  ...fieldProps
}: FormSelectFieldProps<Values>) {
  const {
    field: { value, onChange, onBlur, ref },
  } = useController({ control, name });
  return (
    <SelectField
      {...fieldProps}
      value={typeof value === 'string' ? value : ''}
      onValueChange={onChange}
      onBlur={onBlur}
      ref={ref}
    />
  );
}
