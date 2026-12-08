import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { ProductEditor } from '@/features/admin-products';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.products.editor');
  return { title: t('metaTitle') };
}

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductEditor id={id} />;
}
