'use client';

import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';

import { FormSelectField } from '@/components/ui/select-field';
import { categoryOptions, useCategories } from '@/features/admin-categories';
import { useFieldError } from '@/features/admin-shell';

import { DIGITAL_DELIVERIES, EDITABLE_STATUSES, PRODUCT_TYPES } from '../admin-products.constants';
import type { ProductFormValues } from '../product-form';

type ProductSettingsFieldsProps = { isCreating: boolean; isArchived: boolean };

/** What kind of product it is, how it's delivered, whether it's on sale and where it's listed. */
export function ProductSettingsFields({ isCreating, isArchived }: ProductSettingsFieldsProps) {
  const t = useTranslations('admin.products');
  const {
    control,
    formState: { errors },
  } = useFormContext<ProductFormValues>();
  const fieldError = useFieldError();
  const type = useWatch({ control, name: 'type' });
  const categories = useCategories();

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <FormSelectField
        id="product-type"
        label={t('form.type')}
        hint={isCreating ? t('form.typeHint') : undefined}
        disabled={!isCreating}
        control={control}
        name="type"
        options={PRODUCT_TYPES.map((value) => ({ value, label: t(`type.${value}`) }))}
      />
      {type === 'digital' ? (
        <FormSelectField
          id="product-delivery"
          label={t('form.delivery')}
          error={fieldError(errors.digitalDelivery)}
          control={control}
          name="digitalDelivery"
          options={[
            { value: '', label: t('form.deliveryChoose') },
            ...DIGITAL_DELIVERIES.map((value) => ({ value, label: t(`delivery.${value}`) })),
          ]}
        />
      ) : null}
      <FormSelectField
        id="product-status"
        label={t('form.status')}
        hint={isArchived ? t('form.archivedHint') : t('form.statusHint')}
        error={fieldError(errors.status)}
        control={control}
        name="status"
        options={[
          ...(isArchived
            ? [{ value: 'archived', label: t('status.archived'), disabled: true }]
            : []),
          ...EDITABLE_STATUSES.map((value) => ({ value, label: t(`status.${value}`) })),
        ]}
      />
      <FormSelectField
        id="product-category"
        label={t('form.category')}
        error={fieldError(errors.categoryId)}
        control={control}
        name="categoryId"
        options={[
          { value: '', label: t('form.noCategory') },
          ...categoryOptions(categories.data ?? []),
        ]}
      />
    </div>
  );
}
