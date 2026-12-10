import type { CustomerOrder, CustomerOrderListItem } from './account.types';

export function orderListItem(
  overrides: Partial<CustomerOrderListItem> = {},
): CustomerOrderListItem {
  return {
    number: 'INV-20261210-0001',
    status: 'shipped',
    total: 190000,
    itemCount: 2,
    firstItemName: 'Gayo Coffee',
    createdAt: '2026-12-10T03:00:00.000Z',
    ...overrides,
  };
}

/** A shipped order for two bags of coffee, paid by QRIS. */
export function customerOrder(overrides: Partial<CustomerOrder> = {}): CustomerOrder {
  return {
    number: 'INV-20261210-0001',
    status: 'shipped',
    createdAt: '2026-12-10T03:00:00.000Z',
    paidAt: '2026-12-10T03:10:00.000Z',
    shippedAt: '2026-12-11T02:00:00.000Z',
    completedAt: null,
    cancelledAt: null,
    items: [
      {
        type: 'physical',
        name: 'Gayo Coffee',
        options: [{ name: 'Size', value: '250 g' }],
        sku: 'GAYO-250',
        price: 85000,
        quantity: 2,
        total: 170000,
      },
    ],
    subtotal: 170000,
    shippingCost: 20000,
    total: 190000,
    shipping: {
      address: {
        recipient: 'Budi',
        phone: '+6281234567890',
        line: 'Jl. Senopati 10',
        subdistrict: 'SELONG',
        district: 'KEBAYORAN BARU',
        city: 'JAKARTA SELATAN',
        province: 'DKI JAKARTA',
        postalCode: '12110',
      },
      courier: 'jne',
      service: 'REG',
      trackingNo: 'JNE123',
    },
    payment: { method: 'QRIS', checkoutUrl: null, expiresAt: null },
    invoiceAvailable: true,
    ...overrides,
  };
}
