import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { ProductCreator } from '@/features/admin-products';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.products.create');
  return { title: t('metaTitle') };
}

export default function NewProductPage() {
  return <ProductCreator />;
}
