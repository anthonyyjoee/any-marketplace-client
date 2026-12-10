import type { AuditLogItem } from './audit.api';

/**
 * The fields a recorded change can hold, in the order they are shown. The API stores what changed
 * as free-form objects; a field not listed here is still shown, after these.
 */
export const KNOWN_FIELDS = [
  'status',
  'price',
  'compareAtPrice',
  'stock',
  'refundable',
  'amount',
  'method',
  'courier',
  'trackingNo',
  'orderNumber',
  'reason',
] as const;
export type KnownField = (typeof KNOWN_FIELDS)[number];

/** Fields that hold whole rupiah. */
export const MONEY_FIELDS: readonly string[] = ['price', 'compareAtPrice', 'refundable', 'amount'];

export type AuditChange = {
  field: string;
  /** Absent when the field is only in one of the two. */
  before?: unknown;
  after?: unknown;
};

export const isKnownField = (field: string): field is KnownField =>
  (KNOWN_FIELDS as readonly string[]).includes(field);

/** Each field of a change, with its value before and after. */
export function toChanges(item: Pick<AuditLogItem, 'before' | 'after'>): AuditChange[] {
  const before = item.before ?? {};
  const after = item.after ?? {};
  const fields = [...new Set([...Object.keys(before), ...Object.keys(after)])];
  const rank = (field: string) =>
    isKnownField(field) ? KNOWN_FIELDS.indexOf(field) : KNOWN_FIELDS.length;
  return fields
    .sort((a, b) => rank(a) - rank(b))
    .map((field) => ({
      field,
      ...(field in before && { before: before[field] }),
      ...(field in after && { after: after[field] }),
    }));
}
