import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import { fetchInvoice, fetchMyOrder, fetchMyOrders } from '../account.api';
import { customerOrder, orderListItem } from '../account.fixtures';
import { saveFile } from '../save-file';
import { OrderDetail } from './OrderDetail';
import { OrderHistory } from './OrderHistory';

vi.mock('../account.api', () => ({
  fetchMyOrders: vi.fn(),
  fetchMyOrder: vi.fn(),
  fetchInvoice: vi.fn(),
}));
vi.mock('../save-file', () => ({ saveFile: vi.fn() }));

type LinkHref =
  string | { pathname: string; params?: Record<string, string>; query?: Record<string, string> };
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: LinkHref }) => {
    if (typeof href === 'string') return <a href={`/en${href}`} {...props} />;
    const path = href.pathname.replace('[number]', href.params?.number ?? '');
    const query = href.query ? `?${new URLSearchParams(href.query).toString()}` : '';
    return <a href={`/en${path}${query}`} {...props} />;
  },
}));

const meta = { page: 1, pageSize: 10, total: 1, totalPages: 1 };

beforeEach(() => {
  vi.mocked(fetchMyOrders).mockReset();
  vi.mocked(fetchMyOrder).mockReset();
  vi.mocked(fetchInvoice).mockReset();
  vi.mocked(saveFile).mockReset();
});

describe('OrderHistory', () => {
  it('lists the orders with their status and total, linking to each', async () => {
    vi.mocked(fetchMyOrders).mockResolvedValue({ data: [orderListItem()], meta });
    renderWithProviders(<OrderHistory page={1} />);

    const list = await screen.findByRole('list', { name: 'Your orders' });
    expect(within(list).getByRole('link', { name: 'INV-20261210-0001' })).toHaveAttribute(
      'href',
      '/en/account/orders/INV-20261210-0001',
    );
    expect(within(list).getByText('Shipped')).toBeInTheDocument();
    expect(within(list).getByText(/Gayo Coffee · 2 items/)).toBeInTheDocument();
    expect(fetchMyOrders).toHaveBeenCalledWith('en', 1);
  });

  it('offers to pay an unpaid order from the list', async () => {
    vi.mocked(fetchMyOrders).mockResolvedValue({
      data: [orderListItem({ status: 'pending_payment' })],
      meta,
    });
    renderWithProviders(<OrderHistory page={1} />);

    expect(await screen.findByRole('link', { name: 'Pay now INV-20261210-0001' })).toHaveAttribute(
      'href',
      '/en/account/orders/INV-20261210-0001',
    );
  });

  it('pages through a long history', async () => {
    vi.mocked(fetchMyOrders).mockResolvedValue({
      data: [orderListItem()],
      meta: { ...meta, page: 2, total: 25, totalPages: 3 },
    });
    renderWithProviders(<OrderHistory page={2} />);

    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Previous' })).toHaveAttribute(
      'href',
      '/en/account/orders?page=1',
    );
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '/en/account/orders?page=3',
    );
  });

  it('invites a customer without orders to shop', async () => {
    vi.mocked(fetchMyOrders).mockResolvedValue({ data: [], meta: { ...meta, total: 0 } });
    renderWithProviders(<OrderHistory page={1} />);

    expect(await screen.findByText('You haven’t ordered anything yet.')).toBeInTheDocument();
  });
});

describe('OrderDetail', () => {
  it('shows the items, totals, shipping with tracking, and the invoice', async () => {
    vi.mocked(fetchMyOrder).mockResolvedValue(customerOrder());
    const pdf = new Blob(['%PDF-']);
    vi.mocked(fetchInvoice).mockResolvedValue(pdf);
    renderWithProviders(<OrderDetail number="INV-20261210-0001" />);

    expect(await screen.findByText('Order INV-20261210-0001')).toBeInTheDocument();
    expect(screen.getByText('Size: 250 g')).toBeInTheDocument();
    expect(screen.getByText('Courier: JNE REG')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Track the package' })).toHaveAttribute(
      'href',
      'https://cekresi.com/?noresi=JNE123',
    );
    expect(screen.getByText(/Shipped 11 Dec 2026/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Download invoice (PDF)' }));

    expect(fetchInvoice).toHaveBeenCalledWith('INV-20261210-0001');
    expect(saveFile).toHaveBeenCalledWith(pdf, 'INV-20261210-0001.pdf');
  });

  it('offers the payment page of an unpaid order with the time left, and no invoice', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date('2026-12-10T03:05:30.000Z') });
    vi.mocked(fetchMyOrder).mockResolvedValue(
      customerOrder({
        status: 'pending_payment',
        paidAt: null,
        shippedAt: null,
        invoiceAvailable: false,
        payment: {
          method: null,
          checkoutUrl: 'https://checkout.xendit.co/web/inv-1',
          expiresAt: '2026-12-10T03:30:00.000Z',
        },
      }),
    );
    renderWithProviders(<OrderDetail number="INV-20261210-0001" />);

    expect(await screen.findByRole('link', { name: 'Pay now' })).toHaveAttribute(
      'href',
      'https://checkout.xendit.co/web/inv-1',
    );
    expect(screen.getByText(/^25 minutes left to pay/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /invoice/ })).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it('drops the payment button once the time to pay is over', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date('2026-12-10T03:29:30.000Z') });
    vi.mocked(fetchMyOrder).mockResolvedValue(
      customerOrder({
        status: 'pending_payment',
        paidAt: null,
        shippedAt: null,
        invoiceAvailable: false,
        payment: {
          method: null,
          checkoutUrl: 'https://checkout.xendit.co/web/inv-1',
          expiresAt: '2026-12-10T03:30:00.000Z',
        },
      }),
    );
    renderWithProviders(<OrderDetail number="INV-20261210-0001" />);

    expect(await screen.findByText(/^1 minute left to pay/)).toBeInTheDocument();
    await vi.advanceTimersByTimeAsync(30_000);

    expect(await screen.findByText(/The time to pay has run out/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Pay now' })).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it('names the flat rate instead of its courier code', async () => {
    const order = customerOrder();
    vi.mocked(fetchMyOrder).mockResolvedValue({
      ...order,
      shipping: order.shipping && { ...order.shipping, courier: 'flat', service: 'FLAT' },
    });
    renderWithProviders(<OrderDetail number="INV-20261210-0001" />);

    expect(await screen.findByText('Courier: Flat rate')).toBeInTheDocument();
    expect(screen.queryByText(/FLAT/)).not.toBeInTheDocument();
  });

  it('says when the order isn’t the customer’s', async () => {
    vi.mocked(fetchMyOrder).mockRejectedValue(
      new ApiError(404, { error: { code: 'NOT_FOUND', message: 'Order not found' } }),
    );
    renderWithProviders(<OrderDetail number="INV-19990101-0001" />);

    expect(
      await screen.findByText('We couldn’t find this order in your account.'),
    ).toBeInTheDocument();
  });
});
