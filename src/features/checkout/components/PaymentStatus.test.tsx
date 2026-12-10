import { screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import { fetchOrderStatus } from '../checkout.api';
import type { OrderStatus } from '../checkout.api';
import { PaymentStatus } from './PaymentStatus';

vi.mock('../checkout.api', () => ({ fetchOrderStatus: vi.fn() }));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) => (
    <a href={`/en${href}`} {...props} />
  ),
}));

const pending: OrderStatus = {
  number: 'INV-20261210-0001',
  status: 'pending_payment',
  total: 105000,
  paidAt: null,
  checkoutUrl: 'https://checkout.xendit.co/web/inv-1',
  expiresAt: '2026-12-10T03:30:00.000Z',
};

beforeEach(() => {
  vi.mocked(fetchOrderStatus).mockReset();
});

describe('PaymentStatus', () => {
  it('waits for the payment with a way back to the payment page, then shows it paid', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.mocked(fetchOrderStatus)
      .mockResolvedValueOnce(pending)
      .mockResolvedValue({ ...pending, status: 'paid', paidAt: '2026-12-10T03:05:00.000Z' });
    renderWithProviders(<PaymentStatus token="token" />);

    expect(await screen.findByText('Waiting for your payment')).toBeInTheDocument();
    expect(screen.getByText(/Pay before 10 Dec 2026, 10:30 WIB/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to the payment page' })).toHaveAttribute(
      'href',
      pending.checkoutUrl,
    );

    await vi.advanceTimersByTimeAsync(3_000);

    expect(await screen.findByText('Thank you! Your payment arrived.')).toBeInTheDocument();
    expect(fetchOrderStatus).toHaveBeenCalledWith('token');
    vi.useRealTimers();
  });

  it('says when the time to pay ran out', async () => {
    vi.mocked(fetchOrderStatus).mockResolvedValue({
      ...pending,
      status: 'cancelled',
      checkoutUrl: null,
      expiresAt: null,
    });
    renderWithProviders(<PaymentStatus token="token" />);

    expect(await screen.findByText('This order was cancelled')).toBeInTheDocument();
    expect(screen.getByText(/^Order INV-20261210-0001 · Rp.105.000$/)).toBeInTheDocument();
  });

  it('says when the token names no order', async () => {
    vi.mocked(fetchOrderStatus).mockRejectedValue(
      new ApiError(404, { error: { code: 'NOT_FOUND', message: 'Order not found' } }),
    );
    renderWithProviders(<PaymentStatus token="nonsense" />);

    expect(await screen.findByText('We couldn’t find this order.')).toBeInTheDocument();
  });
});
