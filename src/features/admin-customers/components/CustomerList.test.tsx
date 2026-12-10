import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import * as api from '../customers.api';
import { CustomerList } from './CustomerList';

vi.mock('../customers.api');

const navigation = vi.hoisted(() => ({ search: '', replace: vi.fn() }));
vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/customers',
  useRouter: () => ({ replace: navigation.replace, push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

const customer = {
  id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
  name: 'Siti Rahma',
  email: 'siti@example.com',
  phone: null,
  locale: 'id' as const,
  createdAt: '2026-12-01T03:00:00.000Z',
  orderCount: 3,
  totalSpent: 450_000,
  lastOrderAt: '2026-12-09T03:00:00.000Z',
};

beforeEach(() => {
  navigation.search = '';
  navigation.replace.mockReset();
  vi.mocked(api.fetchCustomers).mockResolvedValue({
    data: [
      customer,
      {
        ...customer,
        id: 'c2',
        name: null,
        email: 'anon@example.com',
        orderCount: 0,
        totalSpent: 0,
        lastOrderAt: null,
      },
    ],
    meta: { page: 1, pageSize: 20, total: 2, totalPages: 1 },
  });
});

describe('CustomerList', () => {
  it('shows each customer’s orders and spending, linking to their page', async () => {
    renderWithProviders(<CustomerList />);

    const row = await screen.findByRole('row', { name: /Siti Rahma/ });
    expect(row).toHaveTextContent('siti@example.com');
    expect(row).toHaveTextContent(/Rp\s450\.000/);
    expect(within(row).getByRole('link', { name: 'Siti Rahma' })).toHaveAttribute(
      'href',
      `/admin/customers/${customer.id}`,
    );
    const unnamed = screen.getByRole('row', { name: /anon@example.com/ });
    expect(unnamed).toHaveTextContent('None yet');
  });

  it('asks the API for the search and sort in the URL, and puts new ones there', async () => {
    navigation.search = 'q=siti&sort=totalSpent:desc&page=2';
    const user = userEvent.setup();
    renderWithProviders(<CustomerList />);

    await screen.findByRole('row', { name: /Siti Rahma/ });
    expect(api.fetchCustomers).toHaveBeenCalledWith({
      page: 2,
      pageSize: 20,
      sort: 'totalSpent:desc',
      q: 'siti',
    });

    await user.click(screen.getByRole('button', { name: 'Last order' }));
    expect(navigation.replace.mock.calls.at(-1)?.[0]).toBe(
      '/admin/customers?q=siti&sort=lastOrderAt%3Adesc',
    );
  });
});
