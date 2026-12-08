'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { FormField } from '@/components/ui/form-field';
import { useFormErrors } from '@/features/admin-shell';

import { MAX_PRICE, MAX_STOCK } from '../admin-products.constants';
import { useSetVariantPrice, useSetVariantStock } from '../hooks/useInventoryMutations';
import {
  changedStock,
  INVENTORY_FORM_FIELDS,
  inventoryChanges,
  inventoryFormSchema,
  toInventoryValues,
} from '../inventory-form';
import type { InventoryFormValues } from '../inventory-form';
import { variantLabel } from '../product-display';
import type { AdminProduct, AdminVariant } from '../products.api';

type VariantInventoryFormProps = { product: AdminProduct; variant: AdminVariant };

/**
 * One variant's price, compare-at price and stock. Stock is saved only if it is still what the
 * admin saw, so a sale made meanwhile is never overwritten.
 */
export function VariantInventoryForm({ product, variant }: VariantInventoryFormProps) {
  const t = useTranslations('admin.products.inventory');
  const hasStock = product.type === 'physical';
  const setPrice = useSetVariantPrice();
  const setStock = useSetVariantStock();
  // The stock the admin last saw: the loaded value, then what a save or a refusal reported.
  const [seenStock, setSeenStock] = useState(variant.stock);
  const [isSaved, setIsSaved] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(inventoryFormSchema(hasStock)),
    defaultValues: toInventoryValues(variant),
  });
  const { formError, clearFormError, showApiError, showFieldError, fieldError } =
    useFormErrors<InventoryFormValues>(setError, INVENTORY_FORM_FIELDS);
  const label = variantLabel(product, variant) ?? variant.sku;
  const id = `variant-${variant.id}`;
  const ref = { productId: product.id, variantId: variant.id };

  const submit = handleSubmit(async (values) => {
    clearFormError();
    setIsSaved(false);
    const changes = inventoryChanges(variant, values, seenStock);
    try {
      let saved: AdminProduct | undefined;
      if (changes.price) saved = await setPrice.mutateAsync({ ...ref, ...changes.price });
      if (changes.stock !== null) {
        saved = await setStock.mutateAsync({
          ...ref,
          stock: changes.stock,
          expectedStock: seenStock,
        });
      }
      const latest = saved?.variants.find((item) => item.id === variant.id) ?? variant;
      setSeenStock(latest.stock);
      reset(toInventoryValues(latest));
      setIsSaved(true);
    } catch (error) {
      const stock = changedStock(error);
      if (stock === null) {
        showApiError(error);
        return;
      }
      setSeenStock(stock);
      showFieldError('stock', t('stockChanged', { stock }));
    }
  });

  return (
    <form
      aria-label={label}
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-3 rounded-lg border border-border p-4"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{label}</span>
        {label === variant.sku ? null : (
          <span className="font-mono text-xs text-muted-foreground">{variant.sku}</span>
        )}
        {variant.isActive ? null : <Badge variant="outline">{t('inactive')}</Badge>}
      </div>
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      <div className="grid gap-3 md:grid-cols-3">
        <FormField
          id={`${id}-price`}
          label={t('price')}
          inputMode="numeric"
          error={fieldError(errors.price, MAX_PRICE)}
          {...register('price')}
        />
        <FormField
          id={`${id}-compare-at`}
          label={t('compareAtPrice')}
          inputMode="numeric"
          hint={t('compareAtHint')}
          error={fieldError(errors.compareAtPrice, MAX_PRICE)}
          {...register('compareAtPrice')}
        />
        {hasStock ? (
          <FormField
            id={`${id}-stock`}
            label={t('stock')}
            inputMode="numeric"
            error={fieldError(errors.stock, MAX_STOCK)}
            {...register('stock')}
          />
        ) : null}
      </div>
      <div className="flex items-center justify-end gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {isSaved ? t('saved') : null}
        </p>
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? t('saving') : t('save')}
        </Button>
      </div>
    </form>
  );
}
