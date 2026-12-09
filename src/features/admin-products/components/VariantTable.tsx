'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { useFormErrors } from '@/features/admin-shell';

import { useSaveVariants } from '../hooks/useVariantMutations';
import { variantPositions } from '../option-filters';
import { variantLabel } from '../product-display';
import type { AdminProduct } from '../products.api';
import { savedPoolLeads } from '../stock-pools';
import {
  SHIPPING_FIELDS,
  hasChanges,
  movedStocks,
  toVariantChanges,
  toVariantTableValues,
  variantTableFields,
  variantTableResolver,
} from '../variant-rows';
import type { RowField, TextRowField, VariantTableValues } from '../variant-rows';
import { ApplyToAll } from './ApplyToAll';
import { SharedShipping } from './SharedShipping';
import { VariantRowsTable } from './VariantRowsTable';

type VariantTableProps = {
  product: AdminProduct;
  /** `inventory`: only prices and stock, for the list's quick edit. */
  mode?: 'all' | 'inventory';
};

const stocksOf = (product: AdminProduct) =>
  new Map(product.variants.map(({ id, stock }) => [id, stock]));

function columnsFor(
  product: AdminProduct,
  mode: VariantTableProps['mode'],
  sameShipping: boolean,
): RowField[] {
  const isPhysical = product.type === 'physical';
  const prices: RowField[] = ['price', 'compareAtPrice', ...(isPhysical ? ['stock' as const] : [])];
  if (mode === 'inventory') return prices;
  const shipping: RowField[] = isPhysical && !sameShipping ? [...SHIPPING_FIELDS] : [];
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
    resolver: variantTableResolver(product.type),
    defaultValues: toVariantTableValues(product),
  });
  const { formError, clearFormError, showApiError, showFieldError } =
    useFormErrors<VariantTableValues>(form.setError, variantTableFields(product.variants.length));
  const { isSubmitting, isDirty } = form.formState;
  const sameShipping = useWatch({ control: form.control, name: 'sameShipping' });
  const columns = columnsFor(product, mode, sameShipping);
  const hasManyVariants = product.variants.length > 1;
  const fillable = columns.filter(
    (column): column is TextRowField => column !== 'sku' && column !== 'isActive',
  );
  const labels = product.variants.map((variant) => variantLabel(product, variant) ?? t('main'));
  const stockLeads = savedPoolLeads(product.variants);

  // Keeps the admin's choice: per-variant sizes that happen to be equal stay per variant.
  const showSaved = (saved: AdminProduct) =>
    form.reset({ ...toVariantTableValues(saved), sameShipping: form.getValues('sameShipping') });

  const submit = form.handleSubmit(async (values) => {
    clearFormError();
    setIsSaved(false);
    const changes = toVariantChanges(product, values.variants, expectedStocks);
    if (!hasChanges(changes)) {
      // Typed differently but the same, e.g. "85.000" for 85000: show the values as saved.
      showSaved(product);
      return;
    }
    try {
      const saved = await save.mutateAsync(changes);
      setExpectedStocks(stocksOf(saved));
      showSaved(saved);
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
        {mode === 'all' && hasManyVariants && product.type === 'physical' ? (
          <SharedShipping rowCount={product.variants.length} />
        ) : null}
        {hasManyVariants ? (
          <ApplyToAll
            rowCount={product.variants.length}
            fields={fillable}
            filters={product.options.map((option) => ({
              name: option.name.id,
              values: option.values.map(({ label }) => label.id),
            }))}
            positions={variantPositions(product)}
            stockLeads={stockLeads}
          />
        ) : null}
        <VariantRowsTable labels={labels} columns={columns} stockLeads={stockLeads} />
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
