import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/api-error';
import { renderWithProviders } from '@/test/render';

import { addCartItem } from '../cart.api';
import { cart } from '../cart.fixtures';
import { AddToCart } from './AddToCart';

vi.mock('../cart.api', () => ({ addCartItem: vi.fn(), fetchCart: vi.fn() }));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) => (
    <a href={`/en${href}`} {...props} />
  ),
}));

const add = vi.mocked(addCartItem);

beforeEach(() => {
  add.mockReset();
});

describe('AddToCart', () => {
  it('adds the chosen quantity of the variant and links to the cart', async () => {
    add.mockResolvedValue(cart());
    const { queryClient } = renderWithProviders(
      <AddToCart variant={{ id: 'v1', soldOut: false }} />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));
    await userEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));
    expect(screen.getByRole('textbox', { name: 'Quantity' })).toHaveValue('3');
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }));

    expect(add).toHaveBeenCalledWith('en', { variantId: 'v1', quantity: 3 });
    expect(await screen.findByText('Added to your cart.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View cart' })).toHaveAttribute('href', '/en/cart');
    expect(queryClient.getQueryData(['cart', 'en'])).toEqual(cart());
  });

  it.each([
    [2, 'Only 3 left, and your cart already has 2.'],
    [0, 'Only 3 left.'],
  ])(
    'explains how many are left when there isn’t enough stock (%i in cart)',
    async (inCart, text) => {
      add.mockRejectedValue(
        new ApiError(409, {
          error: { code: 'OUT_OF_STOCK', message: 'x', details: { available: 3, inCart } },
        }),
      );
      renderWithProviders(<AddToCart variant={{ id: 'v1', soldOut: false }} />);

      await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
      expect(await screen.findByRole('alert')).toHaveTextContent(text);
    },
  );

  it('shows other errors by their code', async () => {
    add.mockRejectedValue(new ApiError(409, { error: { code: 'CART_FULL', message: 'x' } }));
    renderWithProviders(<AddToCart variant={{ id: 'v1', soldOut: false }} />);

    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Your cart is full.'));
  });

  it('can’t add without a matching variant', () => {
    renderWithProviders(<AddToCart variant={undefined} />);
    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeDisabled();
  });
});
