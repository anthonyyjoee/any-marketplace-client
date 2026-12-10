import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';
import { chooseOption } from '@/test/select';

import * as api from '../orders.api';
import { buildOrder } from '../orders.fixtures';
import { OrderDetail } from './OrderDetail';

vi.mock('../orders.api');
vi.mock('@/features/admin-settings', () => ({ useShippingSettings: () => ({ data: undefined }) }));

const order = buildOrder();
const refunded = buildOrder({
  status: 'refunded',
  canRefund: false,
  canShip: false,
  nextStatuses: [],
  refundable: 0,
  refunds: [
    {
      id: 'refund-1',
      amount: 170_000,
      reason: 'Stok habis',
      method: 'manual_bank_transfer',
      status: 'succeeded',
      createdAt: '2026-12-10T05:00:00.000Z',
      createdBy: { id: 'admin-1', name: 'Siti' },
    },
  ],
});

beforeEach(() => {
  vi.mocked(api.fetchOrder).mockResolvedValue(order);
});

async function openRefund() {
  const user = userEvent.setup();
  renderWithProviders(<OrderDetail number={order.number} />);
  await user.click(await screen.findByRole('button', { name: 'Refund' }));
  return { user, dialog: screen.getByRole('dialog') };
}

describe('refunding an order', () => {
  it('refunds everything left through the provider by default', async () => {
    vi.mocked(api.refundOrder).mockResolvedValue({
      ...order,
      canRefund: false,
      refundable: 0,
      refunds: [
        {
          id: 'refund-2',
          amount: 170_000,
          reason: 'Stok habis',
          method: 'provider',
          status: 'pending',
          createdAt: '2026-12-10T05:00:00.000Z',
          createdBy: null,
        },
      ],
    });
    const { user, dialog } = await openRefund();

    expect(within(dialog).getByLabelText('Amount (Rp)')).toHaveValue('170000');
    expect(within(dialog).getByText(/to QRIS/)).toBeInTheDocument();
    await user.type(within(dialog).getByLabelText('Reason'), 'Stok habis');
    await user.click(within(dialog).getByRole('button', { name: 'Refund' }));

    expect(api.refundOrder).toHaveBeenCalledWith(order.number, {
      method: 'provider',
      amount: 170_000,
      reason: 'Stok habis',
    });
    const refunds = await screen.findByRole('region', { name: 'Refunds' });
    expect(refunds).toHaveTextContent('Processing');
    expect(refunds).toHaveTextContent('Through the payment provider');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('records part of it paid by bank transfer, with the transfer reference', async () => {
    vi.mocked(api.refundOrder).mockResolvedValue(refunded);
    const { user, dialog } = await openRefund();

    await chooseOption(user, 'How', 'I paid it back by bank transfer');
    await user.clear(within(dialog).getByLabelText('Amount (Rp)'));
    await user.type(within(dialog).getByLabelText('Amount (Rp)'), '50.000');
    await user.type(within(dialog).getByLabelText('Reason'), 'Rusak');
    await user.type(within(dialog).getByLabelText('Transfer reference'), 'BCA 0912');
    await user.click(within(dialog).getByRole('button', { name: 'Record refund' }));

    expect(api.refundOrder).toHaveBeenCalledWith(order.number, {
      method: 'manual_bank_transfer',
      amount: 50_000,
      reason: 'Rusak',
      transferRef: 'BCA 0912',
    });
    const refunds = await screen.findByRole('region', { name: 'Refunds' });
    expect(refunds).toHaveTextContent('Stok habis');
    expect(refunds).toHaveTextContent('By bank transfer');
    expect(refunds).toHaveTextContent('Siti');
  });

  it('refuses more than is left, and says when the provider can’t refund', async () => {
    vi.mocked(api.refundOrder).mockRejectedValue(
      new ApiError(409, { error: { code: 'REFUND_NOT_SUPPORTED', message: 'no' } }),
    );
    const { user, dialog } = await openRefund();

    await user.clear(within(dialog).getByLabelText('Amount (Rp)'));
    await user.type(within(dialog).getByLabelText('Amount (Rp)'), '200000');
    await user.type(within(dialog).getByLabelText('Reason'), 'x');
    await user.click(within(dialog).getByRole('button', { name: 'Refund' }));
    expect(within(dialog).getByText('Use at most 170,000.')).toBeInTheDocument();

    await user.clear(within(dialog).getByLabelText('Amount (Rp)'));
    await user.type(within(dialog).getByLabelText('Amount (Rp)'), '1000');
    await user.click(within(dialog).getByRole('button', { name: 'Refund' }));
    expect(
      await within(dialog).findByText(/Pay the customer back by bank transfer/),
    ).toBeInTheDocument();
  });
});

describe('cancelling an order', () => {
  it('cancels an unpaid order after asking', async () => {
    const unpaid = buildOrder({
      status: 'pending_payment',
      canCancel: true,
      canShip: false,
      canRefund: false,
      nextStatuses: [],
    });
    vi.mocked(api.fetchOrder).mockResolvedValue(unpaid);
    vi.mocked(api.cancelOrder).mockResolvedValue({
      ...unpaid,
      status: 'cancelled',
      canCancel: false,
    });
    const user = userEvent.setup();
    renderWithProviders(<OrderDetail number={order.number} />);

    await user.click(await screen.findByRole('button', { name: 'Cancel order' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel order' }),
    );

    expect(api.cancelOrder).toHaveBeenCalledWith(order.number);
    expect(await screen.findByText('Cancelled')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancel order' })).not.toBeInTheDocument();
  });
});
