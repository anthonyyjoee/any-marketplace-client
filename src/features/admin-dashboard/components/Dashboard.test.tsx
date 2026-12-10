import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import * as api from '../dashboard.api';
import { Dashboard } from './Dashboard';

vi.mock('../dashboard.api');

const period = (orders: number, revenue: number, refunded = 0) => ({
  since: '2026-12-09T17:00:00.000Z',
  orders,
  sales: revenue + refunded,
  refunded,
  revenue,
});

beforeEach(() => {
  vi.mocked(api.fetchDashboardStats).mockResolvedValue({
    revenue: {
      today: period(0, 0),
      last7Days: period(3, 450_000, 50_000),
      last30Days: period(12, 2_150_000),
    },
    ordersByStatus: {
      pending_payment: 1,
      paid: 2,
      processing: 0,
      shipped: 4,
      delivered: 0,
      completed: 9,
      cancelled: 1,
      refunded: 0,
    },
    lowStock: {
      threshold: 5,
      total: 3,
      items: [
        {
          productId: 'p1',
          name: { id: 'Kunci Lisensi', en: 'License Key' },
          kind: 'license_keys',
          units: 0,
          skus: ['KEY-1'],
        },
        {
          productId: 'p2',
          name: { id: 'Kopi Gayo', en: 'Gayo Coffee' },
          kind: 'stock',
          units: 2,
          skus: ['KOPI-250', 'KOPI-250-G'],
        },
      ],
    },
  });
});

describe('Dashboard', () => {
  it('shows revenue for each period, orders by status and stock running low', async () => {
    renderWithProviders(<Dashboard name="Siti" />);

    expect(screen.getByText('Signed in as Siti.')).toBeInTheDocument();
    const revenue = await screen.findByRole('region', { name: 'Revenue' });
    expect(revenue).toHaveTextContent(/TodayRp\s00 paid orders/);
    expect(revenue).toHaveTextContent(/Last 7 daysRp\s450\.0003 paid ordersRp\s50\.000 refunded/);
    expect(revenue).toHaveTextContent(/Last 30 daysRp\s2\.150\.00012 paid orders/);

    const orders = screen.getByRole('region', { name: 'Orders by status' });
    expect(within(orders).getByRole('link', { name: 'Shipped' })).toHaveAttribute(
      'href',
      '/admin/orders?status=shipped',
    );
    expect(within(orders).getByRole('link', { name: 'Shipped' }).closest('li')).toHaveTextContent(
      '4',
    );

    const lowStock = screen.getByRole('region', { name: 'Low stock' });
    expect(within(lowStock).getByRole('link', { name: 'Gayo Coffee' })).toHaveAttribute(
      'href',
      '/admin/products/p2',
    );
    expect(lowStock).toHaveTextContent('KOPI-250, KOPI-250-G');
    expect(lowStock).toHaveTextContent('2 left');
    expect(lowStock).toHaveTextContent('No keys left');
    expect(lowStock).toHaveTextContent('And 1 more.');
  });
});
