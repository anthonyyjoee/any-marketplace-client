'use client';

import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

import type { StoreOption, StoreVariant } from '../products.types';
import { valueState } from '../variant-selection';
import type { Selection } from '../variant-selection';

type VariantPickerProps = {
  options: StoreOption[];
  variants: StoreVariant[];
  selection: Selection;
  onSelect: (optionKey: string, value: string) => void;
};

/**
 * One group of choices per option (Size, Grind). A value whose matching variants are all sold out
 * is struck through; a value that doesn't exist with the other choices is dimmed. Both stay
 * selectable: picking the latter moves the other choices to a combination that exists.
 */
export function VariantPicker({ options, variants, selection, onSelect }: VariantPickerProps) {
  const t = useTranslations('products.picker');

  return (
    <div className="flex flex-col gap-4">
      {options.map((option) => (
        <fieldset key={option.key} className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{option.name}</legend>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const state = valueState(variants, selection, option.key, value.key);
              const id = `option-${option.key}-${value.key}`;
              return (
                <div key={value.key}>
                  <input
                    type="radio"
                    id={id}
                    name={`option-${option.key}`}
                    value={value.key}
                    checked={selection[option.key] === value.key}
                    onChange={() => onSelect(option.key, value.key)}
                    className="peer sr-only"
                  />
                  <label
                    htmlFor={id}
                    className={cn(
                      'inline-flex h-control cursor-pointer items-center rounded-md border border-input px-4 text-sm transition-colors duration-fast',
                      'peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground',
                      'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring',
                      state === 'soldOut' && 'text-muted-foreground line-through',
                      state === 'unavailable' && 'border-dashed text-muted-foreground',
                    )}
                  >
                    {value.label}
                    {state !== 'available' && (
                      <>
                        {' '}
                        <span className="sr-only">
                          ({state === 'soldOut' ? t('soldOut') : t('otherCombination')})
                        </span>
                      </>
                    )}
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
