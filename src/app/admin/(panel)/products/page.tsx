import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { ProductList } from '@/features/admin-products';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.products');
  return { title: t('metaTitle') };
}

export default function AdminProductsPage() {
  return <ProductList />;
}
