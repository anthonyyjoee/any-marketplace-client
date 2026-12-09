import { screen } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { fetchCart } from '../cart.api';
import { cart, cartLine } from '../cart.fixtures';
import { CartLink } from './CartLink';

vi.mock('../cart.api', () => ({ fetchCart: vi.fn() }));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) => (
    <a href={`/en${href}`} {...props} />
  ),
}));

describe('CartLink', () => {
  it('shows how many items the cart holds', async () => {
    vi.mocked(fetchCart).mockResolvedValue(cart([cartLine({ quantity: 3 })]));
    renderWithProviders(<CartLink />);

    expect(await screen.findByRole('link', { name: 'Cart, 3 items' })).toHaveAttribute(
      'href',
      '/en/cart',
    );
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('is a plain cart link when the cart is empty', async () => {
    vi.mocked(fetchCart).mockResolvedValue(cart([]));
    renderWithProviders(<CartLink />);

    expect(await screen.findByRole('link', { name: 'Cart' })).toBeInTheDocument();
  });
});
