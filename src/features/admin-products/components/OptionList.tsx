'use client';

import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { MAX_OPTIONS, MAX_VARIANTS } from '../admin-products.constants';
import { combinationCount, emptyOption } from '../options-form';
import type { OptionsFormValues } from '../options-form';
import { OptionFields } from './OptionFields';
import type { StockChoice } from './OptionFields';

/**
 * The options of a form whose values have `options`, with how many variants they make. Used to
 * change a product's options and to give a new product its options.
 */
export function OptionList({ stockChoice }: { stockChoice?: StockChoice }) {
  const t = useTranslations('admin.products.options');
  const { control } = useFormContext<OptionsFormValues>();
  const options = useFieldArray({ control, name: 'options' });
  const count = combinationCount(useWatch({ control, name: 'options' }));
  const isTooMany = count > MAX_VARIANTS;

  return (
    <div className="flex flex-col gap-4">
      {options.fields.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('none')}</p>
      ) : null}
      {options.fields.map((field, index) => (
        <OptionFields
          key={field.id}
          index={index}
          stockChoice={stockChoice}
          onRemove={() => options.remove(index)}
        />
      ))}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={options.fields.length >= MAX_OPTIONS}
          onClick={() => options.append(emptyOption())}
        >
          <Plus aria-hidden />
          {t('addOption')}
        </Button>
        <p
          className={cn('text-sm', isTooMany ? 'text-destructive' : 'text-muted-foreground')}
          aria-live="polite"
        >
          {isTooMany
            ? t('tooManyVariants', { count, max: MAX_VARIANTS })
            : t('variantCount', { count })}
        </p>
      </div>
    </div>
  );
}
