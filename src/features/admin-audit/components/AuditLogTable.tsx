'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

import { ADMIN_ORDERS } from '@/config/admin';
import { DataTable } from '@/features/admin-shell';
import type { DataTableColumn } from '@/features/admin-shell';
import { formatDate } from '@/lib/format';

import { ACTION_LABELS, AUDIT_ACTIONS, AUDIT_ENTITIES } from '../admin-audit.constants';
import type { AuditLogItem } from '../audit.api';
import { ChangeList } from './ChangeList';

type AuditLogTableProps = {
  /** Undefined while the first page loads. */
  rows: readonly AuditLogItem[] | undefined;
};

const known = <T extends string>(values: readonly T[], value: string) =>
  values.find((item) => item === value);

/** One page of recorded changes: when, to what, what changed and who did it. */
export function AuditLogTable({ rows }: AuditLogTableProps) {
  const t = useTranslations('admin.audit');
  const locale = useLocale();

  function record(item: AuditLogItem) {
    const entity = known(AUDIT_ENTITIES, item.entity);
    const label = item.label ?? t('deleted');
    return (
      <div className="flex flex-col items-start gap-0.5">
        <span className="text-xs text-muted-foreground">
          {entity ? t(`entities.${entity}`) : item.entity}
        </span>
        {entity === 'order' && item.label ? (
          <Link
            href={`${ADMIN_ORDERS}/${item.label}`}
            className="rounded-sm font-medium outline-ring hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {label}
          </Link>
        ) : (
          <span className="font-medium">{label}</span>
        )}
      </div>
    );
  }

  const columns: DataTableColumn<AuditLogItem>[] = [
    {
      key: 'at',
      header: t('table.at'),
      cell: (item) => <span className="whitespace-nowrap">{formatDate(item.at, locale)}</span>,
    },
    { key: 'record', header: t('table.record'), cell: record },
    {
      key: 'change',
      header: t('table.change'),
      cell: (item) => {
        const action = known(AUDIT_ACTIONS, item.action);
        return (
          <div className="flex flex-col gap-1">
            <span className="font-medium">
              {action ? t(`actions.${ACTION_LABELS[action]}`) : item.action}
            </span>
            <ChangeList item={item} />
          </div>
        );
      },
    },
    {
      key: 'actor',
      header: t('table.actor'),
      cell: (item) =>
        item.actor ? (
          (item.actor.name ?? t('unnamedAdmin'))
        ) : (
          <span className="text-muted-foreground">{t('system')}</span>
        ),
    },
  ];

  return (
    <DataTable
      caption={t('table.caption')}
      columns={columns}
      rows={rows}
      rowKey={(item) => item.id}
      emptyMessage={t('table.empty')}
    />
  );
}
