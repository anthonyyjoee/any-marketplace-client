'use client';

import { useTranslations } from 'next-intl';
import { useFormContext } from 'react-hook-form';
import type { FieldError } from 'react-hook-form';

import { LocalizedField, useFieldError } from '@/features/admin-shell';
import type { routing } from '@/i18n/routing';
import { slugify } from '@/lib/slug';

import {
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  PRODUCT_NAME_MAX_LENGTH,
  SEO_DESCRIPTION_MAX_LENGTH,
  SEO_TITLE_MAX_LENGTH,
} from '../admin-products.constants';
import type { ProductFormValues } from '../product-form';

type Locale = (typeof routing.locales)[number];
type TextField = 'name' | 'slug' | 'description' | 'seo.title' | 'seo.description';

type ProductTextFieldsProps = { isCreating: boolean };

/** What shoppers read, in both languages: name, address, description and search snippet. */
export function ProductTextFields({ isCreating }: ProductTextFieldsProps) {
  const t = useTranslations('admin.products.form');
  const {
    register,
    setValue,
    getFieldState,
    formState: { errors },
  } = useFormContext<ProductFormValues>();
  const fieldError = useFieldError();

  // A new product's slug follows its name until the admin types one; an existing product keeps
  // its slug, because changing it changes the page's address.
  const nameInput = (locale: Locale) =>
    register(`name.${locale}`, {
      onChange: (event: { target: { value: string } }) => {
        if (!isCreating || getFieldState(`slug.${locale}`).isDirty) return;
        setValue(`slug.${locale}`, slugify(event.target.value));
      },
    });
  const inputs = (field: TextField) => ({
    id: register(`${field}.id`),
    en: register(`${field}.en`),
  });
  const errorsOf = (field: { id?: FieldError; en?: FieldError } | undefined, max?: number) => ({
    id: fieldError(field?.id, max),
    en: fieldError(field?.en, max),
  });

  return (
    <div className="flex flex-col gap-4">
      <LocalizedField
        id="product-name"
        label={t('name')}
        inputs={{ id: nameInput('id'), en: nameInput('en') }}
        errors={errorsOf(errors.name, PRODUCT_NAME_MAX_LENGTH)}
      />
      <LocalizedField
        id="product-slug"
        label={t('slug')}
        hint={isCreating ? t('slugHint') : t('slugEditHint')}
        inputs={inputs('slug')}
        errors={errorsOf(errors.slug)}
      />
      <LocalizedField
        id="product-description"
        label={t('description')}
        multiline
        inputs={inputs('description')}
        errors={errorsOf(errors.description, PRODUCT_DESCRIPTION_MAX_LENGTH)}
      />
      <LocalizedField
        id="product-seo-title"
        label={t('seoTitle')}
        hint={t('seoTitleHint', { max: SEO_TITLE_MAX_LENGTH })}
        inputs={inputs('seo.title')}
        errors={errorsOf(errors.seo?.title, SEO_TITLE_MAX_LENGTH)}
      />
      <LocalizedField
        id="product-seo-description"
        label={t('seoDescription')}
        hint={t('seoDescriptionHint', { max: SEO_DESCRIPTION_MAX_LENGTH })}
        multiline
        inputs={inputs('seo.description')}
        errors={errorsOf(errors.seo?.description, SEO_DESCRIPTION_MAX_LENGTH)}
      />
    </div>
  );
}
