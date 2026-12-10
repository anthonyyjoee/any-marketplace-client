'use client';

import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';

export type FilterOption = { value: string; label: string };

type FilterSelectProps = {
  id: string;
  /** Already translated, like the options. */
  label: string;
  value: string;
  /** Include an option with the empty value for "all". */
  options: readonly FilterOption[];
  onChange: (value: string) => void;
};

/** A labelled choice that narrows a list, such as its status; the label sits above it. */
export function FilterSelect({ id, label, value, options, onChange }: FilterSelectProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </NativeSelect>
    </div>
  );
}
