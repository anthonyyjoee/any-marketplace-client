import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';
import { chooseOption } from '@/test/select';

import * as api from '../orders.api';
import { buildOrderListItem } from '../orders.fixtures';
import { OrderList } from './OrderList';

vi.mock('../orders.api');

const navigation = vi.hoisted(() => ({ search: '', replace: vi.fn() }));
vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/orders',
  useRouter: () => ({ replace: navigation.replace, push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(navigation.search),
}));

const paid = buildOrderListItem({ number: 'INV-20261210-0001', total: 170_000, itemCount: 3 });
const guest = buildOrderListItem({
  number: 'INV-20261210-0002',
  status: 'pending_payment',
  contents: 'digital',
  itemCount: 1,
  customer: { name: 'Ani', email: 'ani@example.com', isGuest: true },
});

beforeEach(() => {
  navigation.search = '';
  navigation.replace.mockReset();
  vi.mocked(api.fetchOrders).mockResolvedValue({
    data: [paid, guest],
    meta: { page: 1, pageSize: 20, total: 2, totalPages: 1 },
  });
});

const lastUrl = () => navigation.replace.mock.calls.at(-1)?.[0] as string;

describe('OrderList', () => {
  it('shows each order’s customer, contents, total and status, linking to it', async () => {
    renderWithProviders(<OrderList />);

    const paidRow = await screen.findByRole('row', { name: /INV-20261210-0001/ });
    expect(paidRow).toHaveTextContent('Paid');
    expect(paidRow).toHaveTextContent('Budi Santoso');
    expect(paidRow).toHaveTextContent('3 items');
    expect(paidRow).toHaveTextContent(/Rp\s170\.000/);
    expect(within(paidRow).getByRole('link', { name: 'INV-20261210-0001' })).toHaveAttribute(
      'href',
      '/admin/orders/INV-20261210-0001',
    );
    const guestRow = screen.getByRole('row', { name: /INV-20261210-0002/ });
    expect(guestRow).toHaveTextContent('Awaiting payment');
    expect(guestRow).toHaveTextContent('Guest');
    expect(guestRow).toHaveTextContent('Digital');
  });

  it('asks the API for the search, filters, sort and page in the URL', async () => {
    navigation.search =
      'q=budi&status=paid&type=physical&from=2026-12-01&to=2026-12-10&sort=total:desc&page=2';
    renderWithProviders(<OrderList />);

    await screen.findByRole('row', { name: /INV-20261210-0001/ });
    expect(api.fetchOrders).toHaveBeenCalledWith({
      page: 2,
      pageSize: 20,
      sort: 'total:desc',
      q: 'budi',
      status: 'paid',
      type: 'physical',
      from: '2026-12-01',
      to: '2026-12-10',
    });
    expect(screen.getByLabelText('From')).toHaveValue('2026-12-01');
  });

  it('puts a chosen filter and sort in the URL, back on the first page', async () => {
    navigation.search = 'page=3';
    const user = userEvent.setup();
    renderWithProviders(<OrderList />);
    await screen.findByRole('row', { name: /INV-20261210-0001/ });

    await chooseOption(user, 'Status', 'Shipped');
    expect(lastUrl()).toBe('/admin/orders?status=shipped');

    await user.click(screen.getByRole('button', { name: 'Total' }));
    expect(lastUrl()).toBe('/admin/orders?sort=total%3Adesc');
  });

  it('shows one customer’s orders until asked for everyone’s', async () => {
    navigation.search = 'customerId=7c9e6679-7425-40de-944b-e07fc1f90ae7';
    const user = userEvent.setup();
    renderWithProviders(<OrderList />);

    await screen.findByRole('row', { name: /INV-20261210-0001/ });
    expect(api.fetchOrders).toHaveBeenCalledWith(
      expect.objectContaining({ customerId: '7c9e6679-7425-40de-944b-e07fc1f90ae7' }),
    );
    await user.click(screen.getByRole('button', { name: "Show every customer's orders" }));
    expect(lastUrl()).toBe('/admin/orders');
  });

  it('offers to retry when the list fails to load', async () => {
    vi.mocked(api.fetchOrders).mockRejectedValueOnce(new ApiError(500, null));
    renderWithProviders(<OrderList />);

    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('moves the ticked orders on together and lists the ones that could not move', async () => {
    const shipped = buildOrderListItem({ number: 'INV-20261210-0003', status: 'shipped' });
    vi.mocked(api.fetchOrders).mockResolvedValue({
      data: [paid, guest, shipped],
      meta: { page: 1, pageSize: 20, total: 3, totalPages: 1 },
    });
    vi.mocked(api.changeOrdersStatus).mockResolvedValue([
      { number: paid.number, result: 'changed' },
      { number: shipped.number, result: 'invalid_transition' },
    ]);
    const user = userEvent.setup();
    renderWithProviders(<OrderList />);

    await user.click(await screen.findByRole('checkbox', { name: 'Select all on this page' }));
    expect(
      screen.queryByRole('checkbox', { name: `Select ${guest.number}` }),
    ).not.toBeInTheDocument();
    const bar = screen.getByRole('region', { name: 'Selected rows' });
    expect(bar).toHaveTextContent('2 selected');
    await user.click(within(bar).getByRole('button', { name: 'Mark as processing' }));
    const dialog = screen.getByRole('dialog', { name: 'Mark 2 orders as processing?' });
    await user.click(within(dialog).getByRole('button', { name: 'Mark as processing' }));

    expect(api.changeOrdersStatus).toHaveBeenCalledWith(
      [paid.number, shipped.number],
      'processing',
    );
    expect(await screen.findByRole('status')).toHaveTextContent('1 order updated.');
    expect(screen.getByRole('alert')).toHaveTextContent(
      `1 order didn’t change:${shipped.number}: its status doesn’t allow this change`,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Selected rows' })).not.toBeInTheDocument();
  });
});
