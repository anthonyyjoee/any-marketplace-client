'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { MAX_VARIANTS } from '../admin-products.constants';
import { combinationLabels, matchRows, optionCombinations } from '../new-variants';
import type { ProductFormValues } from '../product-form';
import { newPoolLeads } from '../stock-pools';
import { SHIPPING_FIELDS } from '../variant-rows';
import type { RowField, TextRowField } from '../variant-rows';
import { ApplyToAll } from './ApplyToAll';
import { FirstVariantFields } from './FirstVariantFields';
import { OptionList } from './OptionList';
import { SharedShipping } from './SharedShipping';
import { VariantRowsTable } from './VariantRowsTable';

/**
 * A new product's options and variants, like Shopee's: without options it has one variant;
 * with them, a table gets one row per combination of values, filled in before the product is
 * created. Rows keep what was typed while values are renamed, added or removed.
 */
export function NewVariants() {
  const t = useTranslations('admin.products');
  const { control, getValues, setValue } = useFormContext<ProductFormValues>();
  const options = useWatch({ control, name: 'options' });
  const isPhysical = useWatch({ control, name: 'type' }) === 'physical';
  const sameShipping = useWatch({ control, name: 'sameShipping' });
  const combinations = combinationLabels(options);
  const isTooMany = combinations.length > MAX_VARIANTS;
  const signature = JSON.stringify(combinations);
  // The combinations the rows were made for.
  const shown = useRef<string[][]>([]);

  useEffect(() => {
    const next = combinationLabels(getValues('options'));
    const before = shown.current;
    if (next.length > MAX_VARIANTS || next.length === before.length) {
      // Same count: a value is being renamed, so every row stays where it is.
      if (next.length === before.length) shown.current = next;
      return;
    }
    const first = getValues('variant');
    if (before.length === 0) {
      // Options were just added: start from what was typed for the single variant.
      for (const field of SHIPPING_FIELDS) setValue(`shared.${field}`, first[field]);
    }
    const fresh = () => ({ ...first, sku: '', isActive: true });
    setValue('variants', matchRows(before, getValues('variants'), next, fresh), {
      shouldDirty: true,
    });
    shown.current = next;
  }, [signature, getValues, setValue]);

  if (options.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <OptionList stockChoice={isPhysical ? 'new' : undefined} />
        <FirstVariantFields />
      </div>
    );
  }

  const prices: TextRowField[] = [
    'price',
    'compareAtPrice',
    ...(isPhysical ? ['stock' as const] : []),
  ];
  const shipping: TextRowField[] = isPhysical && !sameShipping ? [...SHIPPING_FIELDS] : [];
  const columns: RowField[] = ['sku', ...prices, ...shipping, 'isActive'];
  const positions = optionCombinations(options);
  const stockLeads = isPhysical ? newPoolLeads(options) : undefined;
  // An unnamed value is called by its place among its option's values, e.g. "Nilai 2".
  const labels = combinations.map((labels, row) =>
    labels
      .map(
        (label, option) =>
          label || t('options.valueNumber', { number: (positions[row]?.[option] ?? 0) + 1 }),
      )
      .join(' / '),
  );

  return (
    <div className="flex flex-col gap-6">
      <OptionList stockChoice={isPhysical ? 'new' : undefined} />
      {isTooMany ? null : (
        <>
          {isPhysical ? <SharedShipping rowCount={labels.length} /> : null}
          {labels.length > 1 ? (
            <ApplyToAll
              rowCount={labels.length}
              fields={[...prices, ...shipping]}
              filters={options.map((option, index) => ({
                name: option.name.id.trim() || t('options.optionNumber', { number: index + 1 }),
                values: option.values.map(
                  ({ label }, position) =>
                    label.id.trim() || t('options.valueNumber', { number: position + 1 }),
                ),
              }))}
              positions={positions}
              stockLeads={stockLeads}
            />
          ) : null}
          <VariantRowsTable labels={labels} columns={columns} stockLeads={stockLeads} />
          <p className="text-sm text-muted-foreground">{t('form.variantsTableHint')}</p>
        </>
      )}
    </div>
  );
}
