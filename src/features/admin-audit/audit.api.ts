import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import type { components, paths } from '@/types/api';

export type AuditLogItem = components['schemas']['AuditLogItem'];
export type AuditLogQuery = NonNullable<
  paths['/api/v1/admin/audit-logs']['get']['parameters']['query']
>;
export type AuditLogPage = {
  data: AuditLogItem[];
  meta: components['schemas']['PageMeta'];
};

export async function fetchAuditLogs(query: AuditLogQuery): Promise<AuditLogPage> {
  return unwrap(browserApi.GET('/api/v1/admin/audit-logs', { params: { query } }));
}
