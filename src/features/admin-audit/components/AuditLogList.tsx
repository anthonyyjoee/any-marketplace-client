'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import {
  DateFilter,
  FilterSelect,
  PageHeader,
  PAGE_PARAM,
  TablePagination,
  useTableParams,
} from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';

import {
  ACTION_LABELS,
  ACTION_PARAM,
  AUDIT_ACTIONS,
  AUDIT_ENTITIES,
  ENTITY_PARAM,
  FROM_PARAM,
  TO_PARAM,
} from '../admin-audit.constants';
import { toAuditQuery } from '../audit-filters';
import { useAuditLogs } from '../hooks/useAuditLogs';
import { AuditLogTable } from './AuditLogTable';

const NO_SORTS: readonly string[] = [];

/** Every change to a price, stock level or order status, and every refund, newest first (ADM-7). */
export function AuditLogList() {
  const t = useTranslations('admin.audit');
  const common = useTranslations('admin.form');
  const messages = useTranslations();
  const params = useTableParams({ sorts: NO_SORTS });
  const query = toAuditQuery({
    page: params.page,
    entity: params.get(ENTITY_PARAM),
    action: params.get(ACTION_PARAM),
    from: params.get(FROM_PARAM),
    to: params.get(TO_PARAM),
  });
  const logs = useAuditLogs(query);
  const meta = logs.data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} description={t('description')} />
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
        <FilterSelect
          id="audit-entity"
          label={t('filters.entity')}
          value={query.entity ?? ''}
          options={[
            { value: '', label: t('filters.allEntities') },
            ...AUDIT_ENTITIES.map((value) => ({ value, label: t(`entities.${value}`) })),
          ]}
          onChange={(value) => params.update({ [ENTITY_PARAM]: value })}
        />
        <FilterSelect
          id="audit-action"
          label={t('filters.action')}
          value={query.action ?? ''}
          options={[
            { value: '', label: t('filters.allActions') },
            ...AUDIT_ACTIONS.map((value) => ({
              value,
              label: t(`actions.${ACTION_LABELS[value]}`),
            })),
          ]}
          onChange={(value) => params.update({ [ACTION_PARAM]: value })}
        />
        <DateFilter
          id="audit-from"
          label={t('filters.from')}
          value={query.from ?? ''}
          onChange={(value) => params.update({ [FROM_PARAM]: value })}
        />
        <DateFilter
          id="audit-to"
          label={t('filters.to')}
          value={query.to ?? ''}
          onChange={(value) => params.update({ [TO_PARAM]: value })}
        />
      </div>
      {logs.error ? (
        <FormAlert className="flex flex-wrap items-center justify-between gap-2">
          {messages(errorMessageKey(logs.error))}
          <Button size="sm" variant="outline" onClick={() => void logs.refetch()}>
            {common('retry')}
          </Button>
        </FormAlert>
      ) : null}
      <AuditLogTable rows={logs.data?.data} />
      {meta ? (
        <TablePagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          onPageChange={(page) => params.update({ [PAGE_PARAM]: String(page) })}
        />
      ) : null}
    </div>
  );
}
