'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';

import {
  CHANGE_MODES,
  CHANGE_UNITS,
  changeableFields,
  changedValue,
  isValidInput,
} from '../bulk-change';
import type { Change, ChangeMode, ChangeUnit } from '../bulk-change';
import { matchingRows } from '../option-filters';
import type { OptionFilter } from '../option-filters';
import { leadRows } from '../stock-pools';
import type { TextRowField, VariantRowValues } from '../variant-rows';

type ApplyToAllProps = {
  rowCount: number;
  /** The columns it can fill, e.g. price, compare-at price and stock. */
  fields: readonly TextRowField[];
  /** The product's options, to fill only the rows of some values, e.g. every "Pro" variant. */
  filters?: readonly OptionFilter[];
  /** Each row's value per option, as positions in `filters`' values. */
  positions?: readonly (readonly number[])[];
  /** Rows that share stock with another show its stock; stock changes go to that row once. */
  stockLeads?: readonly number[];
};

const EMPTY: Partial<Record<TextRowField, string>> = {};
const SALE_CHOICES = ['keep', 'on', 'off'] as const;
type SaleChoice = (typeof SALE_CHOICES)[number];

/**
 * Fills a column of many rows at once, like Shopee's "apply to all": the admin types a price or a
 * stock once and checks the table before saving. It sets the column, or adds to or takes from
 * each row's number (prices also by a percentage), and can put rows on or off sale. Empty fields
 * leave their column as it is; the option filters narrow it to the rows of the values chosen.
 * Taking a combination off sale is how a product leaves out one it doesn't sell.
 */
export function ApplyToAll({
  rowCount,
  fields,
  filters = [],
  positions = [],
  stockLeads,
}: ApplyToAllProps) {
  const t = useTranslations('admin.products.variants');
  const { getValues, setValue } = useFormContext<{ variants: VariantRowValues[] }>();
  const [values, setValues] = useState(EMPTY);
  const [change, setChange] = useState<Change>({ mode: 'set', unit: 'amount' });
  const [sale, setSale] = useState<SaleChoice>('keep');
  const [chosen, setChosen] = useState<(number | null)[]>([]);
  const [applied, setApplied] = useState<number | null>(null);
  const shown = changeableFields(fields, change);
  const filled = shown.filter((field) => isValidInput(values[field] ?? '', change));
  const canUsePercent = changeableFields(fields, { mode: 'increase', unit: 'percent' }).length > 0;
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
      const targets = field === 'stock' && stockLeads ? leadRows(rows, stockLeads) : rows;
      for (const row of targets) {
        const current = getValues(`variants.${row}.${field}`);
        const next = changedValue(current, values[field] ?? '', field, change);
        if (next !== null && next !== current) {
          setValue(`variants.${row}.${field}`, next, { shouldDirty: true });
        }
      }
    }
    if (sale !== 'keep') {
      for (const row of rows) {
        setValue(`variants.${row}.isActive`, sale === 'on', { shouldDirty: true });
      }
    }
    setValues(EMPTY);
    setSale('keep');
    setApplied(rows.length);
  }

  function changeHow(next: Partial<Change>) {
    setApplied(null);
    setValues(EMPTY);
    setChange((current) => ({ ...current, ...next }));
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
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-muted-foreground">{t('applyAll.mode')}</span>
          <NativeSelect
            className="w-40"
            value={change.mode}
            onChange={(event) => changeHow({ mode: event.target.value as ChangeMode })}
          >
            {CHANGE_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {t(`applyAll.modes.${mode}`)}
              </option>
            ))}
          </NativeSelect>
        </label>
        {change.mode !== 'set' && canUsePercent ? (
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-xs text-muted-foreground">{t('applyAll.unit')}</span>
            <NativeSelect
              className="w-40"
              value={change.unit}
              onChange={(event) => changeHow({ unit: event.target.value as ChangeUnit })}
            >
              {CHANGE_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {t(`applyAll.units.${unit}`)}
                </option>
              ))}
            </NativeSelect>
          </label>
        ) : null}
        {shown.map((field) => (
          <label key={field} className="flex flex-col gap-1 text-sm">
            <span className="text-xs text-muted-foreground">{t(`columns.${field}`)}</span>
            <Input
              aria-label={t('applyAll.label', { column: t(`columns.${field}`) })}
              inputMode={
                field === 'sku' ? undefined : change.unit === 'percent' ? 'decimal' : 'numeric'
              }
              className="w-36"
              value={values[field] ?? ''}
              onChange={(event) => {
                setApplied(null);
                setValues((current) => ({ ...current, [field]: event.target.value }));
              }}
            />
          </label>
        ))}
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-muted-foreground">{t('columns.isActive')}</span>
          <NativeSelect
            className="w-40"
            aria-label={t('applyAll.label', { column: t('columns.isActive') })}
            value={sale}
            onChange={(event) => {
              setApplied(null);
              setSale(event.target.value as SaleChoice);
            }}
          >
            {SALE_CHOICES.map((choice) => (
              <option key={choice} value={choice}>
                {t(`applyAll.sale.${choice}`)}
              </option>
            ))}
          </NativeSelect>
        </label>
        <Button
          type="button"
          variant="outline"
          disabled={(filled.length === 0 && sale === 'keep') || rows.length === 0}
          onClick={apply}
        >
          {isFiltered ? t('applyAll.applySome', { count: rows.length }) : t('applyAll.apply')}
        </Button>
      </div>
      {change.mode !== 'set' && change.unit === 'percent' ? (
        <p className="text-sm text-muted-foreground">{t('applyAll.percentRounding')}</p>
      ) : null}
      <p role="status" className="text-sm text-muted-foreground">
        {applied === null ? null : t('applyAll.applied', { count: applied })}
      </p>
    </fieldset>
  );
}
