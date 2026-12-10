import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import * as api from '../orders.api';
import { buildOrder } from '../orders.fixtures';
import { OrderDetail } from './OrderDetail';

vi.mock('../orders.api');

const order = buildOrder();

beforeEach(() => {
  vi.mocked(api.fetchOrder).mockResolvedValue(order);
});

describe('OrderDetail', () => {
  it('shows what was bought, by whom, the payment and the history', async () => {
    renderWithProviders(<OrderDetail number={order.number} />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Order INV-20261210-0001' }),
    ).toBeInTheDocument();
    const items = screen.getByRole('region', { name: 'Items' });
    expect(items).toHaveTextContent('Gayo Coffee');
    expect(items).toHaveTextContent('Weight: 250 g · KOPI-250');
    expect(items).toHaveTextContent(/2 × Rp\s75\.000/);
    expect(items).toHaveTextContent(/Total\s*Rp\s170\.000/);
    const customer = screen.getByRole('region', { name: 'Customer' });
    expect(customer).toHaveTextContent('0812-3456-7890');
    expect(customer).toHaveTextContent('Selong, Kebayoran Baru');
    expect(customer).toHaveTextContent('Courier: JNE REG');
    expect(within(customer).getByRole('link', { name: 'All their orders' })).toHaveAttribute(
      'href',
      `/admin/orders?customerId=${order.customer.userId}`,
    );
    expect(screen.getByRole('region', { name: 'Payment' })).toHaveTextContent('QRIS');
    const history = screen.getByRole('region', { name: 'History' });
    expect(history).toHaveTextContent('Order placed');
    expect(history).toHaveTextContent('Status: Paid');
    expect(history).toHaveTextContent('System');
  });

  it('moves the order on after asking, and shows the answer', async () => {
    vi.mocked(api.changeOrderStatus).mockResolvedValue({
      ...order,
      status: 'processing',
      nextStatuses: ['completed'],
    });
    const user = userEvent.setup();
    renderWithProviders(<OrderDetail number={order.number} />);

    await user.click(await screen.findByRole('button', { name: 'Mark as processing' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('Order INV-20261210-0001 will show as being prepared.');
    await user.click(within(dialog).getByRole('button', { name: 'Mark as processing' }));

    expect(api.changeOrderStatus).toHaveBeenCalledWith(order.number, 'processing');
    expect(await screen.findByText('Processing')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mark as processing' })).not.toBeInTheDocument();
  });

  it('keeps the dialog open with the reason when the API refuses', async () => {
    vi.mocked(api.changeOrderStatus).mockRejectedValue(
      new ApiError(409, { error: { code: 'INVALID_STATUS_TRANSITION', message: 'no' } }),
    );
    const user = userEvent.setup();
    renderWithProviders(<OrderDetail number={order.number} />);

    await user.click(await screen.findByRole('button', { name: 'Mark as completed' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Mark as completed' }),
    );

    expect(
      await within(screen.getByRole('dialog')).findByText(/can't move to that status/),
    ).toBeInTheDocument();
  });

  it('saves internal notes', async () => {
    vi.mocked(api.saveOrderNotes).mockResolvedValue({ ...order, notes: 'Bungkus kado' });
    const user = userEvent.setup();
    renderWithProviders(<OrderDetail number={order.number} />);

    await user.type(
      await screen.findByRole('textbox', { name: 'Internal notes' }),
      '  Bungkus kado ',
    );
    await user.click(screen.getByRole('button', { name: 'Save notes' }));

    expect(api.saveOrderNotes).toHaveBeenCalledWith(order.number, 'Bungkus kado');
    expect(await screen.findByRole('status')).toHaveTextContent('Notes saved.');
  });

  it('says so when there is no such order', async () => {
    vi.mocked(api.fetchOrder).mockRejectedValue(
      new ApiError(404, { error: { code: 'NOT_FOUND', message: 'no' } }),
    );
    renderWithProviders(<OrderDetail number="INV-0" />);

    expect(await screen.findByText(/couldn't find/)).toBeInTheDocument();
  });
});
