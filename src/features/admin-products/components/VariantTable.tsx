'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { useFormErrors } from '@/features/admin-shell';

import { useSaveVariants } from '../hooks/useVariantMutations';
import { variantLabel } from '../product-display';
import type { AdminProduct } from '../products.api';
import {
  DIMENSIONS,
  hasChanges,
  movedStocks,
  toVariantChanges,
  toVariantTableValues,
  variantTableFields,
  variantTableSchema,
} from '../variant-rows';
import type { RowField, TextRowField, VariantTableValues } from '../variant-rows';
import { ApplyToAll } from './ApplyToAll';
import { VariantRowsTable } from './VariantRowsTable';

type VariantTableProps = {
  product: AdminProduct;
  /** `inventory`: only prices and stock, for the list's quick edit. */
  mode?: 'all' | 'inventory';
};

const stocksOf = (product: AdminProduct) =>
  new Map(product.variants.map(({ id, stock }) => [id, stock]));

function columnsFor(product: AdminProduct, mode: VariantTableProps['mode']): RowField[] {
  const isPhysical = product.type === 'physical';
  const prices: RowField[] = ['price', 'compareAtPrice', ...(isPhysical ? ['stock' as const] : [])];
  if (mode === 'inventory') return prices;
  const shipping: RowField[] = isPhysical ? ['weightG', ...DIMENSIONS] : [];
  return ['sku', ...prices, ...shipping, 'isActive'];
}

/**
 * Every variant of a product in one table, saved at once (ADM-2): SKU, price, compare-at price,
 * stock, weight, size and whether it is on sale. Stock is saved only where it is still what the
 * admin saw, so a sale made meanwhile is never overwritten.
 */
export function VariantTable({ product, mode = 'all' }: VariantTableProps) {
  const t = useTranslations('admin.products.variants');
  const save = useSaveVariants(product.id);
  // The stock the admin last saw of each variant: as loaded, then what a save or a refusal said.
  const [expectedStocks, setExpectedStocks] = useState(() => stocksOf(product));
  const [isSaved, setIsSaved] = useState(false);
  const form = useForm({
    resolver: zodResolver(variantTableSchema(product.type)),
    defaultValues: toVariantTableValues(product),
  });
  const { formError, clearFormError, showApiError, showFieldError } =
    useFormErrors<VariantTableValues>(form.setError, variantTableFields(product.variants.length));
  const { isSubmitting, isDirty } = form.formState;
  const columns = columnsFor(product, mode);
  const fillable = columns.filter(
    (column): column is TextRowField => column !== 'sku' && column !== 'isActive',
  );
  const labels = product.variants.map((variant) => variantLabel(product, variant) ?? t('main'));

  const submit = form.handleSubmit(async (values) => {
    clearFormError();
    setIsSaved(false);
    const changes = toVariantChanges(product, values.variants, expectedStocks);
    if (!hasChanges(changes)) {
      // Typed differently but the same, e.g. "85.000" for 85000: show the values as saved.
      form.reset(toVariantTableValues(product));
      return;
    }
    try {
      const saved = await save.mutateAsync(changes);
      setExpectedStocks(stocksOf(saved));
      form.reset(toVariantTableValues(saved));
      setIsSaved(true);
    } catch (error) {
      const moved = movedStocks(error);
      if (!moved) {
        showApiError(error);
        return;
      }
      setExpectedStocks((current) => new Map([...current, ...moved]));
      product.variants.forEach(({ id }, row) => {
        const stock = moved.get(id);
        if (stock !== undefined)
          showFieldError(`variants.${row}.stock`, t('stockChanged', { stock }));
      });
    }
  });

  return (
    <FormProvider {...form}>
      <form
        aria-label={t('title')}
        noValidate
        onSubmit={(event) => void submit(event)}
        className="flex flex-col gap-4"
      >
        {formError ? <FormAlert>{formError}</FormAlert> : null}
        {product.variants.length > 1 ? (
          <ApplyToAll rowCount={product.variants.length} fields={fillable} />
        ) : null}
        <VariantRowsTable labels={labels} columns={columns} />
        {mode === 'all' ? <p className="text-sm text-muted-foreground">{t('hint')}</p> : null}
        <div className="flex items-center justify-end gap-3">
          <p role="status" className="text-sm text-muted-foreground">
            {isSaved ? t('saved') : null}
          </p>
          <Button type="submit" disabled={isSubmitting || !isDirty}>
            {isSubmitting ? t('saving') : t('save')}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
