import { ORDER_STATUSES } from './admin-orders.constants';
import type { OrderStatus } from './admin-orders.constants';
import type { AdminOrder } from './orders.api';

type Address = Omit<NonNullable<AdminOrder['shipping']>['address'], 'recipient' | 'phone'>;

/** An address as it goes on a parcel: recipient, street, area, then city and postal code. */
export function addressLines(address: Address): string[] {
  return [
    address.line,
    [address.subdistrict, address.district].filter(Boolean).join(', '),
    `${address.city}, ${address.province} ${address.postalCode}`,
  ];
}

export const isOrderStatus = (value: unknown): value is OrderStatus =>
  typeof value === 'string' && (ORDER_STATUSES as readonly string[]).includes(value);

export type HistoryEvent =
  | { kind: 'status'; from: OrderStatus | null; to: OrderStatus }
  | { kind: 'refund'; amount: number; method: string }
  | { kind: 'downloadReset'; itemId: string }
  | { kind: 'other'; action: string };

/** What a recorded change says, read defensively: the log keeps whatever was written. */
export function describeHistory(entry: AdminOrder['history'][number]): HistoryEvent {
  const { before, after } = entry;
  if (entry.action === 'status.update' && isOrderStatus(after?.status)) {
    return {
      kind: 'status',
      from: isOrderStatus(before?.status) ? before.status : null,
      to: after.status,
    };
  }
  if (entry.action === 'refund.create' && typeof after?.amount === 'number') {
    return {
      kind: 'refund',
      amount: after.amount,
      method: typeof after.method === 'string' ? after.method : '',
    };
  }
  if (entry.action === 'download.reset' && typeof after?.itemId === 'string') {
    return { kind: 'downloadReset', itemId: after.itemId };
  }
  return { kind: 'other', action: entry.action };
}
