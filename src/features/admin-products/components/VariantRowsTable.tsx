'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Input } from '@/components/ui/input';
import { useFieldError } from '@/features/admin-shell';
import { cn } from '@/lib/utils';

import { ROW_FIELD_MAX } from '../variant-rows';
import type { RowField, TextRowField, VariantRowValues } from '../variant-rows';

/** Text columns that take numbers, typed the Indonesian way ("150.000"). */
const NUMERIC: ReadonlySet<RowField> = new Set([
  'price',
  'compareAtPrice',
  'stock',
  'weightG',
  'lengthCm',
  'widthCm',
  'heightCm',
]);

type VariantRowsTableProps = {
  /** One label per row, e.g. "500 g / Bubuk". */
  labels: readonly string[];
  columns: readonly RowField[];
  /** For each row, the row whose stock it shares (itself when it has its own). */
  stockLeads?: readonly number[];
};

type SharedStockCellProps = { row: number; lead: number; label: string; leadLabel: string };

/** The stock of a row that shares its pool with an earlier one: shown, and kept the same. */
function SharedStockCell({ row, lead, label, leadLabel }: SharedStockCellProps) {
  const t = useTranslations('admin.products.variants');
  const { control, getValues, setValue } = useFormContext<{ variants: VariantRowValues[] }>();
  const stock = useWatch({ control, name: `variants.${lead}.stock` });
  const hintId = `variant-${row}-stock-shared`;

  useEffect(() => {
    if (getValues(`variants.${row}.stock`) !== stock) setValue(`variants.${row}.stock`, stock);
  }, [row, stock, getValues, setValue]);

  return (
    <div className="flex flex-col gap-1">
      <Input
        aria-label={label}
        aria-describedby={hintId}
        readOnly
        value={stock}
        className="min-w-24 bg-muted"
      />
      {/* Short to keep rows low in long tables; the whole sentence for screen readers and on hover. */}
      <p
        id={hintId}
        title={t('sharedStock', { variant: leadLabel })}
        className="text-xs whitespace-nowrap text-muted-foreground"
      >
        <span aria-hidden>{t('sharedStockShort')}</span>
        <span className="sr-only">{t('sharedStock', { variant: leadLabel })}</span>
      </p>
    </div>
  );
}

/**
 * Every variant as a row of inputs, inside a form whose values have `variants` (one row each).
 * Each input is named after its column and row for screen readers, and shows its own error.
 */
export function VariantRowsTable({ labels, columns, stockLeads }: VariantRowsTableProps) {
  const t = useTranslations('admin.products.variants');
  const fieldError = useFieldError();
  const {
    register,
    formState: { errors },
  } = useFormContext<{ variants: VariantRowValues[] }>();

  function renderCell(row: number, column: RowField, label: string) {
    const name = `variants.${row}.${column}` as const;
    const cellLabel = t('cell', { column: t(`columns.${column}`), variant: label });
    if (column === 'isActive') {
      return (
        <input
          type="checkbox"
          aria-label={cellLabel}
          className="size-4 accent-primary"
          {...register(`variants.${row}.isActive`)}
        />
      );
    }
    const lead = stockLeads?.[row] ?? row;
    if (column === 'stock' && lead !== row) {
      return (
        <SharedStockCell row={row} lead={lead} label={cellLabel} leadLabel={labels[lead] ?? ''} />
      );
    }
    const textColumn: TextRowField = column;
    const error = fieldError(errors.variants?.[row]?.[textColumn], ROW_FIELD_MAX[textColumn]);
    const errorId = `variant-${row}-${column}-error`;
    return (
      <div className="flex flex-col gap-1">
        <Input
          aria-label={cellLabel}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          inputMode={NUMERIC.has(column) ? 'numeric' : undefined}
          autoCapitalize={column === 'sku' ? 'characters' : undefined}
          className={column === 'sku' ? 'min-w-32' : 'min-w-24'}
          {...register(name)}
        />
        {error ? (
          <p id={errorId} className="text-xs text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <caption className="sr-only">{t('caption')}</caption>
        <thead className="bg-muted text-muted-foreground">
          <tr>
            <th scope="col" className="px-3 py-2 text-start font-medium whitespace-nowrap">
              {t('variant')}
            </th>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className={cn(
                  'px-3 py-2 font-medium whitespace-nowrap',
                  column === 'isActive' ? 'text-center' : 'text-start',
                )}
              >
                {t(`columns.${column}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((label, row) => (
            <tr key={`${row}-${label}`} className="border-t border-border">
              <th scope="row" className="px-3 py-2 text-start align-top font-medium">
                <span className="flex h-control items-center whitespace-nowrap">{label}</span>
              </th>
              {columns.map((column) => (
                <td
                  key={column}
                  className={cn('px-2 py-2 align-top', column === 'isActive' && 'text-center')}
                >
                  {column === 'isActive' ? (
                    <span className="flex h-control items-center justify-center">
                      {renderCell(row, column, label)}
                    </span>
                  ) : (
                    renderCell(row, column, label)
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
