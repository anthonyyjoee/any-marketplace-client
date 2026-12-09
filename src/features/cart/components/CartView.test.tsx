import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { fetchCart, removeCartItem, updateCartItem } from '../cart.api';
import { cart, cartLine } from '../cart.fixtures';
import { CartView } from './CartView';

vi.mock('../cart.api', () => ({
  fetchCart: vi.fn(),
  updateCartItem: vi.fn(),
  removeCartItem: vi.fn(),
}));

type LinkHref = string | { pathname: string; params: { slug: string } };
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: LinkHref }) => (
    <a
      href={`/en${typeof href === 'string' ? href : href.pathname.replace('[slug]', href.params.slug)}`}
      {...props}
    />
  ),
}));

beforeEach(() => {
  vi.mocked(fetchCart).mockReset();
  vi.mocked(updateCartItem).mockReset();
  vi.mocked(removeCartItem).mockReset();
});

describe('CartView', () => {
  it('lists the lines with the subtotal and a way to checkout', async () => {
    vi.mocked(fetchCart).mockResolvedValue(cart());
    renderWithProviders(<CartView />);

    const items = await screen.findByRole('list', { name: 'Cart items' });
    expect(within(items).getByRole('link', { name: 'Gayo Coffee' })).toHaveAttribute(
      'href',
      '/en/products/gayo-coffee',
    );
    expect(within(items).getByText('Size: 250 g · Grind: Whole beans')).toBeInTheDocument();
    expect(within(items).getByText('Rp 85.000 each')).toBeInTheDocument();
    expect(screen.getByText('Subtotal (2 items)')).toBeInTheDocument();
    expect(screen.getAllByText('Rp 170.000')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Continue to checkout' })).toHaveAttribute(
      'href',
      '/en/checkout',
    );
  });

  it('changes the quantity and shows the cart the API answers with', async () => {
    vi.mocked(fetchCart).mockResolvedValue(cart());
    vi.mocked(updateCartItem).mockResolvedValue(
      cart([cartLine({ quantity: 3, lineTotal: 255000 })]),
    );
    renderWithProviders(<CartView />);

    await userEvent.click(await screen.findByRole('button', { name: 'Increase quantity' }));

    expect(updateCartItem).toHaveBeenCalledWith('en', cartLine().id, 3);
    expect(await screen.findByText('Subtotal (3 items)')).toBeInTheDocument();
  });

  it('removes a line', async () => {
    vi.mocked(fetchCart).mockResolvedValue(cart());
    vi.mocked(removeCartItem).mockResolvedValue(cart([]));
    renderWithProviders(<CartView />);

    await userEvent.click(
      await screen.findByRole('button', { name: 'Remove Gayo Coffee from the cart' }),
    );

    expect(removeCartItem).toHaveBeenCalledWith('en', cartLine().id);
    expect(await screen.findByText('Your cart is empty.')).toBeInTheDocument();
  });

  it('marks lines that can’t be bought and holds back checkout', async () => {
    vi.mocked(fetchCart).mockResolvedValue(
      cart([
        cartLine({ issue: 'exceedsStock', quantity: 5, maxQuantity: 2 }),
        cartLine({ id: 'l2', name: 'Jasmine Tea', issue: 'soldOut', maxQuantity: 0 }),
      ]),
    );
    vi.mocked(updateCartItem).mockResolvedValue(cart());
    renderWithProviders(<CartView />);

    expect(await screen.findByText('Only 2 left. Lower the quantity.')).toBeInTheDocument();
    expect(screen.getByText('Sold out. Remove it from your cart.')).toBeInTheDocument();
    expect(
      screen.queryByRole('textbox', { name: 'Quantity of Jasmine Tea' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue to checkout' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Change to 2' }));
    expect(updateCartItem).toHaveBeenCalledWith('en', cartLine().id, 2);
  });

  it('applies a typed quantity when the field loses focus', async () => {
    vi.mocked(fetchCart).mockResolvedValue(cart());
    vi.mocked(updateCartItem).mockResolvedValue(cart());
    renderWithProviders(<CartView />);

    const field = await screen.findByRole('textbox', { name: 'Quantity of Gayo Coffee' });
    await userEvent.clear(field);
    await userEvent.type(field, '50');
    expect(updateCartItem).not.toHaveBeenCalled();
    await userEvent.tab();

    // Capped at what the line can hold.
    expect(updateCartItem).toHaveBeenCalledWith('en', cartLine().id, 10);
  });

  it('shows an empty cart', async () => {
    vi.mocked(fetchCart).mockResolvedValue(cart([]));
    renderWithProviders(<CartView />);

    expect(await screen.findByText('Your cart is empty.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse products' })).toHaveAttribute(
      'href',
      '/en/products',
    );
  });
});
