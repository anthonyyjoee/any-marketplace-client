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
vi.mock('@/features/admin-settings', () => ({
  useShippingSettings: () => ({
    data: {
      availableCouriers: [
        { code: 'jne', name: 'JNE' },
        { code: 'sicepat', name: 'SiCepat' },
      ],
    },
  }),
}));

const order = buildOrder();
const shipped = buildOrder({
  status: 'shipped',
  canShip: false,
  nextStatuses: ['delivered', 'completed'],
  shipping: order.shipping && { ...order.shipping, trackingNo: 'JNE0123' },
});

beforeEach(() => {
  vi.mocked(api.fetchOrder).mockResolvedValue(order);
});

async function openDialog() {
  const user = userEvent.setup();
  renderWithProviders(<OrderDetail number={order.number} />);
  await user.click(await screen.findByRole('button', { name: 'Ship' }));
  return { user, dialog: screen.getByRole('dialog') };
}

describe('shipping an order', () => {
  it('sends the tracking number, and shows the order as shipped', async () => {
    vi.mocked(api.shipOrder).mockResolvedValue(shipped);
    const { user, dialog } = await openDialog();

    expect(within(dialog).getByRole('combobox', { name: 'Courier' })).toHaveTextContent(
      'As chosen at checkout: JNE REG',
    );
    await user.type(within(dialog).getByLabelText('Tracking number (resi)'), 'JNE0123');
    await user.click(within(dialog).getByRole('button', { name: 'Mark as shipped' }));

    expect(api.shipOrder).toHaveBeenCalledWith(order.number, { trackingNo: 'JNE0123' });
    expect(await screen.findByText('Tracking number: JNE0123')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ship' })).not.toBeInTheDocument();
  });

  it('sends another courier and its service when the parcel went another way', async () => {
    vi.mocked(api.shipOrder).mockResolvedValue(shipped);
    const { user, dialog } = await openDialog();

    await user.type(within(dialog).getByLabelText('Tracking number (resi)'), 'SC1');
    await chooseOption(user, 'Courier', 'SiCepat');
    await user.type(within(dialog).getByLabelText('Service'), 'BEST');
    await user.click(within(dialog).getByRole('button', { name: 'Mark as shipped' }));

    expect(api.shipOrder).toHaveBeenCalledWith(order.number, {
      trackingNo: 'SC1',
      courier: 'sicepat',
      service: 'BEST',
    });
  });

  it('checks the tracking number before sending, and shows what the API refuses', async () => {
    vi.mocked(api.shipOrder).mockRejectedValue(
      new ApiError(400, {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'no',
          details: [{ path: 'body.courier', message: 'Unknown courier' }],
        },
      }),
    );
    const { user, dialog } = await openDialog();

    await user.type(within(dialog).getByLabelText('Tracking number (resi)'), 'JNE 01');
    await user.click(within(dialog).getByRole('button', { name: 'Mark as shipped' }));
    expect(within(dialog).getByText(/Use letters, digits and dashes/)).toBeInTheDocument();
    expect(api.shipOrder).not.toHaveBeenCalled();

    await user.clear(within(dialog).getByLabelText('Tracking number (resi)'));
    await user.type(within(dialog).getByLabelText('Tracking number (resi)'), 'JNE01');
    await user.click(within(dialog).getByRole('button', { name: 'Mark as shipped' }));
    expect(await within(dialog).findByText("This field isn't valid.")).toBeInTheDocument();
  });
});
