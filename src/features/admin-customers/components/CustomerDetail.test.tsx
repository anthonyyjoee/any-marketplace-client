import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import * as api from '../customers.api';
import { CustomerDetail } from './CustomerDetail';

vi.mock('../customers.api');

const id = '7c9e6679-7425-40de-944b-e07fc1f90ae7';

beforeEach(() => {
  vi.mocked(api.fetchCustomer).mockResolvedValue({
    id,
    name: 'Siti Rahma',
    email: 'siti@example.com',
    phone: '+6281234567890',
    locale: 'en',
    createdAt: '2026-12-01T03:00:00.000Z',
    orderCount: 12,
    totalSpent: 450_000,
    lastOrderAt: '2026-12-09T03:00:00.000Z',
    addresses: [
      {
        id: 'a1',
        recipient: 'Siti',
        phone: '+6281234567890',
        line: 'Jl. Braga 1',
        destination: {
          id: 1,
          province: 'Jawa Barat',
          city: 'Bandung',
          district: 'Sumur Bandung',
          subdistrict: null,
          postalCode: '40111',
        },
        isDefault: true,
        createdAt: '2026-12-01T03:00:00.000Z',
      },
    ],
    recentOrders: [
      {
        number: 'INV-20261209-0003',
        status: 'shipped',
        createdAt: '2026-12-09T03:00:00.000Z',
        paidAt: '2026-12-09T03:05:00.000Z',
        customer: { name: 'Siti Rahma', email: 'siti@example.com', isGuest: false },
        total: 150_000,
        itemCount: 1,
        contents: 'physical',
      },
    ],
  });
});

describe('CustomerDetail', () => {
  it('shows contact details, spending, addresses and latest orders', async () => {
    renderWithProviders(<CustomerDetail id={id} />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Siti Rahma' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Contact' })).toHaveTextContent('0812-3456-7890');
    expect(screen.getByRole('region', { name: 'Contact' })).toHaveTextContent('English');
    expect(screen.getByRole('region', { name: 'Orders' })).toHaveTextContent(/Rp\s450\.000/);
    expect(screen.getByRole('region', { name: 'Addresses' })).toHaveTextContent(
      'Bandung, Jawa Barat 40111',
    );
    const orders = screen.getByRole('region', { name: 'Latest orders' });
    expect(within(orders).getByRole('link', { name: 'INV-20261209-0003' })).toHaveAttribute(
      'href',
      '/admin/orders/INV-20261209-0003',
    );
    expect(orders).toHaveTextContent('Shipped');
    expect(within(orders).getByRole('link', { name: 'All their orders' })).toHaveAttribute(
      'href',
      `/admin/orders?customerId=${id}`,
    );
  });

  it('says so when there is no such customer', async () => {
    vi.mocked(api.fetchCustomer).mockRejectedValue(
      new ApiError(404, { error: { code: 'NOT_FOUND', message: 'no' } }),
    );
    renderWithProviders(<CustomerDetail id={id} />);

    expect(await screen.findByText(/couldn't find/)).toBeInTheDocument();
  });
});
