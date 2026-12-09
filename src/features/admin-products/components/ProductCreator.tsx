'use client';

import { useTranslations } from 'next-intl';

import { PageHeader } from '@/features/admin-shell';

import { BackToProducts } from './BackToProducts';
import { ProductForm } from './ProductForm';

/** The new-product page: details, options and variants; images and files follow once it exists. */
export function ProductCreator() {
  const t = useTranslations('admin.products.create');
  return (
    <div className="flex flex-col gap-6">
      <BackToProducts />
      <PageHeader title={t('title')} description={t('description')} />
      <ProductForm />
    </div>
  );
}
