import type { AuditLogQuery } from './audit.api';

/** What a change can be about, as the API names it. */
export const AUDIT_ENTITIES = ['order', 'product_variant'] as const satisfies readonly NonNullable<
  AuditLogQuery['entity']
>[];

/** The kinds of change recorded, as the API names them. */
export const AUDIT_ACTIONS = [
  'status.update',
  'refund.create',
  'price.update',
  'stock.update',
  'download.reset',
] as const satisfies readonly NonNullable<AuditLogQuery['action']>[];

/** Order statuses a change can name, labelled under `admin.orders.status`. */
export const ORDER_STATUSES = [
  'pending_payment',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'completed',
  'cancelled',
  'refunded',
] as const;

/** How a refund was paid back. */
export const REFUND_METHODS = ['provider', 'manual_bank_transfer'] as const;

/** Each kind of change's label key under `admin.audit.actions`; message keys can't hold dots. */
export const ACTION_LABELS = {
  'status.update': 'statusUpdate',
  'refund.create': 'refundCreate',
  'price.update': 'priceUpdate',
  'stock.update': 'stockUpdate',
  'download.reset': 'downloadReset',
} as const satisfies Record<(typeof AUDIT_ACTIONS)[number], string>;

export const AUDIT_PAGE_SIZE = 20;

export const ENTITY_PARAM = 'entity';
export const ACTION_PARAM = 'action';
export const FROM_PARAM = 'from';
export const TO_PARAM = 'to';

/** TanStack Query keys. */
export const auditKeys = {
  all: ['admin', 'audit-logs'] as const,
  list: (query: AuditLogQuery) => [...auditKeys.all, 'list', query] as const,
};
