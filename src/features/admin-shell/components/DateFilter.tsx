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

/** A labelled day that bounds a list, such as the first day orders were placed; the label sits above it. */
export function DateFilter({ id, label, value, onChange }: DateFilterProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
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
