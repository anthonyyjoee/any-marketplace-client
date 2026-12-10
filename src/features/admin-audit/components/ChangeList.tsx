'use client';

import { useTranslations } from 'next-intl';

import { formatRupiah } from '@/lib/format';

import { ORDER_STATUSES, REFUND_METHODS } from '../admin-audit.constants';
import { isKnownField, MONEY_FIELDS, toChanges } from '../audit-changes';
import type { AuditLogItem } from '../audit.api';

type ChangeListProps = { item: Pick<AuditLogItem, 'before' | 'after'> };

/** What one recorded change did, field by field: `Status: Paid → Shipped`. */
export function ChangeList({ item }: ChangeListProps) {
  const t = useTranslations('admin.audit');
  const orders = useTranslations('admin.orders.status');

  function show(field: string, value: unknown): string {
    if (value === null || value === undefined || value === '') return t('none');
    if (MONEY_FIELDS.includes(field) && typeof value === 'number') return formatRupiah(value);
    const status = field === 'status' ? ORDER_STATUSES.find((item) => item === value) : undefined;
    if (status) return orders(status);
    const method = field === 'method' ? REFUND_METHODS.find((item) => item === value) : undefined;
    if (method) return t(`methods.${method}`);
    return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
      ? String(value)
      : JSON.stringify(value);
  }

  const changes = toChanges(item);
  if (changes.length === 0) return null;
  return (
    <dl className="flex flex-col gap-0.5 text-sm">
      {changes.map(({ field, ...values }) => (
        <div key={field} className="flex flex-wrap gap-x-1">
          <dt className="text-muted-foreground">
            {isKnownField(field) ? t(`fields.${field}`) : field}:
          </dt>
          <dd>
            {'before' in values && 'after' in values
              ? t('fromTo', {
                  before: show(field, values.before),
                  after: show(field, values.after),
                })
              : show(field, 'after' in values ? values.after : values.before)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
