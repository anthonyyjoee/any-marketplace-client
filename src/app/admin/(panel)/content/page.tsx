import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { ContentEditor } from '@/features/admin-content';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.content');
  return { title: t('metaTitle') };
}

export default function AdminContentPage() {
  return <ContentEditor />;
}
