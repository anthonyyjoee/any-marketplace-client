import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import { placeOrder } from '../checkout.api';
import type { CheckoutResult } from '../checkout.api';
import { PlaceOrder } from './PlaceOrder';

vi.mock('../checkout.api', () => ({ placeOrder: vi.fn() }));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) => (
    <a href={`/en${href}`} {...props} />
  ),
  getPathname: ({ href }: { href: string }) => `/en${href}`,
}));

const contact = { email: 'budi@example.com', name: 'Budi', phone: '+6281234567890' };
const result: CheckoutResult = {
  orderNumber: 'INV-20261210-0001',
  statusToken: 'token',
  status: 'pending_payment',
  total: 105000,
  checkoutUrl: 'https://checkout.xendit.co/web/inv-1',
  expiresAt: '2026-12-10T10:30:00.000Z',
};
const assign = vi.fn();
const originalLocation = window.location;

beforeEach(() => {
  vi.mocked(placeOrder).mockReset();
  assign.mockReset();
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: { origin: 'https://store.example', assign },
  });
});

afterEach(() => {
  Object.defineProperty(window, 'location', { configurable: true, value: originalLocation });
});

function renderPlaceOrder(onShippingChanged = vi.fn()) {
  renderWithProviders(
    <PlaceOrder
      contact={contact}
      shipping={null}
      total={105000}
      onShippingChanged={onShippingChanged}
    />,
  );
  return screen.getByRole('button', { name: /^Place order and pay Rp.105.000$/ });
}

describe('PlaceOrder', () => {
  it('places the order once and goes to the payment page', async () => {
    vi.mocked(placeOrder).mockResolvedValue(result);
    const button = renderPlaceOrder();

    await userEvent.click(button);

    expect(placeOrder).toHaveBeenCalledWith('en', expect.stringMatching(/^[\w-]{36}$/), {
      contact,
      shipping: null,
      returnUrl: 'https://store.example/en/checkout/complete',
    });
    expect(assign).toHaveBeenCalledWith(result.checkoutUrl);
    expect(screen.getByRole('button', { name: 'Placing your order…' })).toBeDisabled();
  });

  it('retries with the same key after a failure', async () => {
    vi.mocked(placeOrder)
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValue(result);
    const button = renderPlaceOrder();

    await userEvent.click(button);
    expect(
      await screen.findByText("Can't reach the server. Check your connection and try again."),
    ).toBeInTheDocument();
    await userEvent.click(button);

    const [first, second] = vi.mocked(placeOrder).mock.calls;
    expect(second?.[1]).toBe(first?.[1]);
    expect(assign).toHaveBeenCalledOnce();
  });

  it('sends the customer back to shipping when its price changed', async () => {
    vi.mocked(placeOrder).mockRejectedValue(
      new ApiError(409, { error: { code: 'SHIPPING_RATE_CHANGED', message: 'changed' } }),
    );
    const onShippingChanged = vi.fn();
    const button = renderPlaceOrder(onShippingChanged);

    await userEvent.click(button);

    await vi.waitFor(() => expect(onShippingChanged).toHaveBeenCalledOnce());
    expect(assign).not.toHaveBeenCalled();
  });
});
