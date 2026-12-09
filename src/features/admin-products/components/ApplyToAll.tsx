'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';

import { matchingRows } from '../option-filters';
import type { OptionFilter } from '../option-filters';
import type { TextRowField, VariantRowValues } from '../variant-rows';

type ApplyToAllProps = {
  rowCount: number;
  /** The columns it can fill, e.g. price, compare-at price and stock. */
  fields: readonly TextRowField[];
  /** The product's options, to fill only the rows of some values, e.g. every "Pro" variant. */
  filters?: readonly OptionFilter[];
  /** Each row's value per option, as positions in `filters`' values. */
  positions?: readonly (readonly number[])[];
};

const EMPTY: Partial<Record<TextRowField, string>> = {};

/**
 * Fills a column of many rows at once, like Shopee's "apply to all": the admin types a price or a
 * stock once and checks the table before saving. Empty fields leave their column as it is; the
 * option filters narrow it to the rows of the values chosen.
 */
export function ApplyToAll({ rowCount, fields, filters = [], positions = [] }: ApplyToAllProps) {
  const t = useTranslations('admin.products.variants');
  const { setValue } = useFormContext<{ variants: VariantRowValues[] }>();
  const [values, setValues] = useState(EMPTY);
  const [chosen, setChosen] = useState<(number | null)[]>([]);
  const [applied, setApplied] = useState<number | null>(null);
  const filled = fields.filter((field) => values[field]?.trim());
  // Choices beyond the options there are now (one was just removed) no longer count.
  const activeChoices = filters.map((filter, option) => {
    const position = chosen[option] ?? null;
    return position !== null && position < filter.values.length ? position : null;
  });
  const isFiltered = activeChoices.some((position) => position !== null);
  const rows = isFiltered
    ? matchingRows(positions, activeChoices)
    : Array.from({ length: rowCount }, (_, row) => row);

  function apply() {
    for (const field of filled) {
      for (const row of rows) {
        setValue(`variants.${row}.${field}`, values[field]?.trim() ?? '', { shouldDirty: true });
      }
    }
    setValues(EMPTY);
    setApplied(rows.length);
  }

  function choose(option: number, value: string) {
    setApplied(null);
    const next = [...activeChoices];
    next[option] = value === '' ? null : Number(value);
    setChosen(next);
  }

  return (
    <fieldset className="flex flex-col gap-3 rounded-lg border border-dashed border-border p-4">
      <legend className="px-1 text-sm font-medium">{t('applyAll.title')}</legend>
      <p className="text-sm text-muted-foreground">{t('applyAll.hint')}</p>
      {filters.length > 0 ? (
        <div className="flex flex-wrap items-end gap-3">
          {filters.map((filter, option) => (
            <label key={option} className="flex flex-col gap-1 text-sm">
              <span className="text-xs text-muted-foreground">{filter.name}</span>
              <NativeSelect
                className="w-40"
                value={activeChoices[option] === null ? '' : String(activeChoices[option])}
                onChange={(event) => choose(option, event.target.value)}
              >
                <option value="">{t('applyAll.anyValue')}</option>
                {filter.values.map((label, position) => (
                  <option key={position} value={String(position)}>
                    {label}
                  </option>
                ))}
              </NativeSelect>
            </label>
          ))}
        </div>
      ) : null}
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
        <Button
          type="button"
          variant="outline"
          disabled={filled.length === 0 || rows.length === 0}
          onClick={apply}
        >
          {isFiltered ? t('applyAll.applySome', { count: rows.length }) : t('applyAll.apply')}
        </Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {applied === null ? null : t('applyAll.applied', { count: applied })}
      </p>
    </fieldset>
  );
}
