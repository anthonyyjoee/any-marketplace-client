'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { auditKeys } from '../admin-audit.constants';
import { fetchAuditLogs } from '../audit.api';
import type { AuditLogQuery } from '../audit.api';

/** One page of recorded changes. The previous page stays on screen while the next one loads. */
export function useAuditLogs(query: AuditLogQuery) {
  return useQuery({
    queryKey: auditKeys.list(query),
    queryFn: () => fetchAuditLogs(query),
    placeholderData: keepPreviousData,
  });
}
