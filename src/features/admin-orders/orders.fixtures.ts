import type { AdminOrder, AdminOrderListItem } from './orders.api';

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

/** A paid order with one shipped item, as its admin page shows it, unless overridden. */
export function buildOrder(overrides: Partial<AdminOrder> = {}): AdminOrder {
  return {
    number: 'INV-20261210-0001',
    status: 'paid',
    locale: 'id',
    createdAt: '2026-12-10T03:00:00.000Z',
    paidAt: '2026-12-10T03:05:00.000Z',
    shippedAt: null,
    completedAt: null,
    cancelledAt: null,
    customer: {
      userId: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
      name: 'Budi Santoso',
      email: 'budi@example.com',
      phone: '+6281234567890',
    },
    items: [
      {
        id: 'item-1',
        productId: 'product-1',
        type: 'physical',
        name: { id: 'Kopi Gayo', en: 'Gayo Coffee' },
        options: [{ name: { id: 'Berat', en: 'Weight' }, value: { id: '250 g', en: '250 g' } }],
        sku: 'KOPI-250',
        price: 75_000,
        quantity: 2,
        total: 150_000,
        weightG: 250,
        downloads: null,
      },
    ],
    subtotal: 150_000,
    shippingCost: 20_000,
    total: 170_000,
    shipping: {
      address: {
        recipient: 'Budi',
        phone: '+6281234567890',
        line: 'Jl. Senopati 10',
        subdistrict: 'Selong',
        district: 'Kebayoran Baru',
        city: 'Jakarta Selatan',
        province: 'DKI Jakarta',
        postalCode: '12110',
      },
      courier: 'jne',
      service: 'REG',
      trackingNo: null,
    },
    payment: {
      provider: 'xendit',
      status: 'paid',
      method: 'QRIS',
      amount: 170_000,
      paidAt: '2026-12-10T03:05:00.000Z',
      checkoutUrl: null,
      expiresAt: null,
    },
    notes: null,
    nextStatuses: ['processing', 'completed'],
    canShip: true,
    canCancel: false,
    refunds: [],
    refundable: 170_000,
    canRefund: true,
    history: [
      {
        action: 'status.update',
        before: { status: 'pending_payment' },
        after: { status: 'paid' },
        actor: null,
        at: '2026-12-10T03:05:00.000Z',
      },
    ],
    ...overrides,
  };
}
