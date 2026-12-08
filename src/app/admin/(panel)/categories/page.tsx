import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { CategoryManager } from '@/features/admin-categories';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.categories');
  return { title: t('metaTitle') };
}

export default function AdminCategoriesPage() {
  return <CategoryManager />;
}
