'use client';

import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';

import { SelectField } from '@/components/ui/select-field';
import { categoryOptions, useCategories } from '@/features/admin-categories';
import { useFieldError } from '@/features/admin-shell';

import { DIGITAL_DELIVERIES, EDITABLE_STATUSES, PRODUCT_TYPES } from '../admin-products.constants';
import type { ProductFormValues } from '../product-form';

type ProductSettingsFieldsProps = { isCreating: boolean; isArchived: boolean };

/** What kind of product it is, how it's delivered, whether it's on sale and where it's listed. */
export function ProductSettingsFields({ isCreating, isArchived }: ProductSettingsFieldsProps) {
  const t = useTranslations('admin.products');
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<ProductFormValues>();
  const fieldError = useFieldError();
  const type = useWatch({ control, name: 'type' });
  const categories = useCategories();

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <SelectField
        id="product-type"
        label={t('form.type')}
        hint={isCreating ? t('form.typeHint') : undefined}
        disabled={!isCreating}
        {...register('type')}
      >
        {PRODUCT_TYPES.map((value) => (
          <option key={value} value={value}>
            {t(`type.${value}`)}
          </option>
        ))}
      </SelectField>
      {type === 'digital' ? (
        <SelectField
          id="product-delivery"
          label={t('form.delivery')}
          error={fieldError(errors.digitalDelivery)}
          {...register('digitalDelivery')}
        >
          <option value="">{t('form.deliveryChoose')}</option>
          {DIGITAL_DELIVERIES.map((value) => (
            <option key={value} value={value}>
              {t(`delivery.${value}`)}
            </option>
          ))}
        </SelectField>
      ) : null}
      <SelectField
        id="product-status"
        label={t('form.status')}
        hint={isArchived ? t('form.archivedHint') : t('form.statusHint')}
        error={fieldError(errors.status)}
        {...register('status')}
      >
        {isArchived ? (
          <option value="archived" disabled>
            {t('status.archived')}
          </option>
        ) : null}
        {EDITABLE_STATUSES.map((value) => (
          <option key={value} value={value}>
            {t(`status.${value}`)}
          </option>
        ))}
      </SelectField>
      <SelectField
        id="product-category"
        label={t('form.category')}
        error={fieldError(errors.categoryId)}
        {...register('categoryId')}
      >
        <option value="">{t('form.noCategory')}</option>
        {categoryOptions(categories.data ?? []).map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
    </div>
  );
}
