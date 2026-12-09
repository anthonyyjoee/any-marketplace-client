'use client';

import { Minus, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';

type QuantityStepperProps = {
  value: number;
  /** Called with a whole number between 1 and `max`. */
  onChange: (value: number) => void;
  max: number;
  disabled?: boolean;
  /** Names the field for screen readers, e.g. "Quantity of Gayo Coffee". */
  label: string;
};

/**
 * − and + buttons around the quantity. A typed number is applied when the field loses focus or on
 * Enter, so a cart line isn't saved after every keystroke.
 */
export function QuantityStepper({ value, onChange, max, disabled, label }: QuantityStepperProps) {
  const t = useTranslations('cart.quantity');
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (next: number) => Math.min(max, Math.max(1, Math.trunc(next) || 1));
  const commit = () => {
    if (draft === null) return;
    const next = clamp(Number(draft));
    setDraft(null);
    if (next !== value) onChange(next);
  };

  return (
    <div className="inline-flex items-center rounded-md border border-input">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t('decrease')}
        disabled={disabled || value <= 1}
        onClick={() => onChange(clamp(value - 1))}
      >
        <Minus aria-hidden />
      </Button>
      <input
        // Text, not number: no spinner arrows next to the − and + buttons.
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={draft ?? String(value)}
        disabled={disabled}
        onChange={(event) => setDraft(event.target.value.replace(/\D/g, ''))}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            commit();
          }
        }}
        aria-label={label}
        className="h-control w-12 bg-transparent text-center text-sm outline-ring focus-visible:outline-2 disabled:opacity-50"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t('increase')}
        disabled={disabled || value >= max}
        onClick={() => onChange(clamp(value + 1))}
      >
        <Plus aria-hidden />
      </Button>
    </div>
  );
}
