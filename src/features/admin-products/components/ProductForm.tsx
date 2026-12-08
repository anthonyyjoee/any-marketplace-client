'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import type { Resolver } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { ADMIN_PRODUCTS } from '@/config/admin';
import { FormSection, useFormErrors } from '@/features/admin-shell';

import { useCreateProduct, useUpdateProduct } from '../hooks/useProductMutations';
import {
  PRODUCT_FORM_FIELDS,
  productFormSchema,
  toCreateBody,
  toProductFormValues,
  toUpdateBody,
} from '../product-form';
import type { ProductFormOutput, ProductFormValues } from '../product-form';
import type { AdminProduct } from '../products.api';
import { FirstVariantFields } from './FirstVariantFields';
import { ProductSettingsFields } from './ProductSettingsFields';
import { ProductTextFields } from './ProductTextFields';

type ProductFormProps = {
  /** The product to edit; none to create one, which then opens on its own page. */
  product?: AdminProduct;
};

/** A product's texts in both languages, its settings and, when creating it, its first variant. */
export function ProductForm({ product }: ProductFormProps) {
  const t = useTranslations('admin.products.form');
  const router = useRouter();
  const isCreating = product === undefined;
  const create = useCreateProduct();
  const update = useUpdateProduct(product?.id ?? '');
  const [isSaved, setIsSaved] = useState(false);
  // The type decides which variant fields count, so the schema follows the type chosen.
  const resolver: Resolver<ProductFormValues, unknown, ProductFormOutput> = (values, ...rest) =>
    zodResolver(productFormSchema(values.type, isCreating))(values, ...rest);
  const form = useForm({ resolver, defaultValues: toProductFormValues(product) });
  const { formError, clearFormError, showApiError } = useFormErrors(
    form.setError,
    PRODUCT_FORM_FIELDS,
  );
  const { isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    clearFormError();
    setIsSaved(false);
    try {
      if (isCreating) {
        const created = await create.mutateAsync(toCreateBody(values));
        router.push(`${ADMIN_PRODUCTS}/${created.id}`);
        return;
      }
      const saved = await update.mutateAsync(toUpdateBody(values));
      form.reset(toProductFormValues(saved));
      setIsSaved(true);
    } catch (error) {
      showApiError(error);
    }
  });

  let submitLabel = isCreating ? t('create') : t('save');
  if (isSubmitting) submitLabel = isCreating ? t('creating') : t('saving');

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-6">
        {formError ? <FormAlert>{formError}</FormAlert> : null}
        <FormSection title={t('sections.details')}>
          <ProductTextFields isCreating={isCreating} />
        </FormSection>
        <FormSection title={t('sections.settings')}>
          <ProductSettingsFields
            isCreating={isCreating}
            isArchived={product?.status === 'archived'}
          />
        </FormSection>
        {isCreating ? (
          <FormSection title={t('sections.firstVariant')} description={t('firstVariantHint')}>
            <FirstVariantFields />
          </FormSection>
        ) : null}
        <div className="flex items-center justify-end gap-3">
          <p role="status" className="text-sm text-muted-foreground">
            {isSaved ? t('saved') : null}
          </p>
          <Button type="submit" disabled={isSubmitting}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
