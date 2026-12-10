import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { AuditLogList } from '@/features/admin-audit';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.audit');
  return { title: t('metaTitle') };
}

export default function AdminAuditLogsPage() {
  return <AuditLogList />;
}
