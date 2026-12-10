import type { AdminOrderListItem } from './orders.api';

let sequence = 0;

/** An order as the admin list shows it: a paid physical order unless overridden. */
export function buildOrderListItem(
  overrides: Partial<AdminOrderListItem> = {},
): AdminOrderListItem {
  sequence += 1;
  return {
    number: `INV-20261210-${String(sequence).padStart(4, '0')}`,
    status: 'paid',
    createdAt: '2026-12-10T03:00:00.000Z',
    paidAt: '2026-12-10T03:05:00.000Z',
    customer: { name: 'Budi Santoso', email: 'budi@example.com', isGuest: false },
    total: 170_000,
    itemCount: 2,
    contents: 'physical',
    ...overrides,
  };
}
