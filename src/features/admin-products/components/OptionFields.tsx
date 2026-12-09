'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { LocalizedField, useFieldError } from '@/features/admin-shell';

import { MAX_OPTION_VALUES, OPTION_NAME_MAX_LENGTH } from '../admin-products.constants';
import { emptyValue } from '../options-form';
import type { OptionsFormValues } from '../options-form';

/** Whether an option may share stock: for a new product, or a saved one (saving moves stock). */
export type StockChoice = 'new' | 'saved';

type OptionFieldsProps = { index: number; onRemove: () => void; stockChoice?: StockChoice };

/**
 * One option: its name in both languages, its values, each in both languages, and, for physical
 * products, whether each value has its own stock.
 */
export function OptionFields({ index, onRemove, stockChoice }: OptionFieldsProps) {
  const t = useTranslations('admin.products.options');
  const fieldError = useFieldError();
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<OptionsFormValues>();
  const values = useFieldArray({ control, name: `options.${index}.values` });
  const name = useWatch({ control, name: `options.${index}.name.id` });
  const optionErrors = errors.options?.[index];
  const optionName = name || t('optionNumber', { number: index + 1 });

  return (
    <fieldset className="flex flex-col gap-3 rounded-md border border-border p-4">
      <legend className="px-1 text-sm font-medium">{optionName}</legend>
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <LocalizedField
            id={`option-${index}-name`}
            label={t('name')}
            inputs={{
              id: register(`options.${index}.name.id`),
              en: register(`options.${index}.name.en`),
            }}
            errors={{
              id: fieldError(optionErrors?.name?.id, OPTION_NAME_MAX_LENGTH),
              en: fieldError(optionErrors?.name?.en, OPTION_NAME_MAX_LENGTH),
            }}
          />
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t('removeOption', { name: optionName })}
          onClick={onRemove}
        >
          <Trash2 aria-hidden />
        </Button>
      </div>
      {stockChoice ? (
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 size-4 accent-primary"
            aria-labelledby={`option-${index}-stock`}
            aria-describedby={`option-${index}-stock-hint`}
            {...register(`options.${index}.splitsStock`)}
          />
          <span className="flex flex-col gap-1">
            <span id={`option-${index}-stock`}>{t('splitsStock')}</span>
            <span id={`option-${index}-stock-hint`} className="text-xs text-muted-foreground">
              {t('splitsStockHint')}
              {stockChoice === 'saved' ? ` ${t('splitsStockSaved')}` : null}
            </span>
          </span>
        </label>
      ) : null}
      <ul className="flex flex-col gap-3 ps-4">
        {values.fields.map((field, valueIndex) => {
          const valueErrors = optionErrors?.values?.[valueIndex]?.label;
          const label = t('valueNumber', { number: valueIndex + 1 });
          return (
            <li key={field.id} className="flex items-start gap-2">
              <div className="flex-1">
                <LocalizedField
                  id={`option-${index}-value-${valueIndex}`}
                  label={label}
                  inputs={{
                    id: register(`options.${index}.values.${valueIndex}.label.id`),
                    en: register(`options.${index}.values.${valueIndex}.label.en`),
                  }}
                  errors={{
                    id: fieldError(valueErrors?.id, OPTION_NAME_MAX_LENGTH),
                    en: fieldError(valueErrors?.en, OPTION_NAME_MAX_LENGTH),
                  }}
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t('removeValue', { value: label, name: optionName })}
                disabled={values.fields.length === 1}
                onClick={() => values.remove(valueIndex)}
              >
                <Trash2 aria-hidden />
              </Button>
            </li>
          );
        })}
      </ul>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="w-fit"
        disabled={values.fields.length >= MAX_OPTION_VALUES}
        onClick={() => values.append(emptyValue())}
      >
        <Plus aria-hidden />
        {t('addValue', { name: optionName })}
      </Button>
    </fieldset>
  );
}
