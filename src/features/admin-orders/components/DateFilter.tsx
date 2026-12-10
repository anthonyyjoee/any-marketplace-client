'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type DateFilterProps = {
  id: string;
  /** Already translated. */
  label: string;
  /** `YYYY-MM-DD`, or empty for none. */
  value: string;
  onChange: (value: string) => void;
};

/** A labelled day that bounds a list, such as the first day orders were placed. */
export function DateFilter({ id, label, value, onChange }: DateFilterProps) {
  return (
    <div className="flex items-center gap-2">
      <Label htmlFor={id} className="whitespace-nowrap">
        {label}
      </Label>
      <Input
        id={id}
        type="date"
        className="w-auto"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
