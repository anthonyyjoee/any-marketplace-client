'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import type { TextRowField, VariantRowValues } from '../variant-rows';

type ApplyToAllProps = {
  rowCount: number;
  /** The columns it can fill, e.g. price, compare-at price and stock. */
  fields: readonly TextRowField[];
};

const EMPTY: Partial<Record<TextRowField, string>> = {};

/**
 * Fills a column of every row at once, like Shopee's "apply to all": the admin types a price or a
 * stock once and checks the table before saving. Empty fields leave their column as it is.
 */
export function ApplyToAll({ rowCount, fields }: ApplyToAllProps) {
  const t = useTranslations('admin.products.variants');
  const { setValue } = useFormContext<{ variants: VariantRowValues[] }>();
  const [values, setValues] = useState(EMPTY);
  const [applied, setApplied] = useState<number | null>(null);
  const filled = fields.filter((field) => values[field]?.trim());

  function apply() {
    for (const field of filled) {
      for (let row = 0; row < rowCount; row += 1) {
        setValue(`variants.${row}.${field}`, values[field]?.trim() ?? '', { shouldDirty: true });
      }
    }
    setValues(EMPTY);
    setApplied(rowCount);
  }

  return (
    <fieldset className="flex flex-col gap-3 rounded-lg border border-dashed border-border p-4">
      <legend className="px-1 text-sm font-medium">{t('applyAll.title')}</legend>
      <p className="text-sm text-muted-foreground">{t('applyAll.hint')}</p>
      <div className="flex flex-wrap items-end gap-3">
        {fields.map((field) => (
          <label key={field} className="flex flex-col gap-1 text-sm">
            <span className="text-xs text-muted-foreground">{t(`columns.${field}`)}</span>
            <Input
              aria-label={t('applyAll.label', { column: t(`columns.${field}`) })}
              inputMode={field === 'sku' ? undefined : 'numeric'}
              className="w-36"
              value={values[field] ?? ''}
              onChange={(event) => {
                setApplied(null);
                setValues((current) => ({ ...current, [field]: event.target.value }));
              }}
            />
          </label>
        ))}
        <Button type="button" variant="outline" disabled={filled.length === 0} onClick={apply}>
          {t('applyAll.apply')}
        </Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {applied === null ? null : t('applyAll.applied', { count: applied })}
      </p>
    </fieldset>
  );
}
