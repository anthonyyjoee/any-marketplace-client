import { act, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { mergeGuestCart } from '../cart.api';
import { cart } from '../cart.fixtures';
import { CartSessionSync } from './CartSessionSync';

type Listener = (event: string, session: { user: { id: string } } | null) => void;
const listeners: Listener[] = [];

vi.mock('@/lib/supabase/browser', () => ({
  getSupabaseBrowserClient: () => ({
    auth: {
      onAuthStateChange: (listener: Listener) => {
        listeners.push(listener);
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      },
    },
  }),
}));
vi.mock('../cart.api', () => ({ mergeGuestCart: vi.fn() }));

const merge = vi.mocked(mergeGuestCart);
const emit = (event: string, userId?: string) =>
  act(() => {
    for (const listener of listeners) listener(event, userId ? { user: { id: userId } } : null);
  });

beforeEach(() => {
  listeners.length = 0;
  sessionStorage.clear();
  merge.mockReset();
  merge.mockResolvedValue(cart());
});

describe('CartSessionSync', () => {
  it('merges the guest cart once when the customer signs in', async () => {
    const { queryClient } = renderWithProviders(<CartSessionSync />);

    emit('SIGNED_IN', 'u1');
    await waitFor(() => expect(merge).toHaveBeenCalledWith('en'));
    await waitFor(() => expect(queryClient.getQueryData(['cart', 'en'])).toEqual(cart()));

    // Supabase repeats SIGNED_IN when the tab regains focus.
    emit('SIGNED_IN', 'u1');
    emit('TOKEN_REFRESHED', 'u1');
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(merge).toHaveBeenCalledTimes(1);
  });

  it('merges on a page that loads already signed in, and not for guests', async () => {
    renderWithProviders(<CartSessionSync />);

    emit('INITIAL_SESSION');
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(merge).not.toHaveBeenCalled();

    emit('INITIAL_SESSION', 'u1');
    await waitFor(() => expect(merge).toHaveBeenCalledTimes(1));
  });

  it('merges again after signing out and in, and drops the cart on sign-out', async () => {
    const { queryClient } = renderWithProviders(<CartSessionSync />);

    emit('SIGNED_IN', 'u1');
    await waitFor(() => expect(merge).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(queryClient.getQueryData(['cart', 'en'])).toBeDefined());

    emit('SIGNED_OUT');
    expect(queryClient.getQueryData(['cart', 'en'])).toBeUndefined();

    emit('SIGNED_IN', 'u1');
    await waitFor(() => expect(merge).toHaveBeenCalledTimes(2));
  });

  it('tries again on the next event when the merge fails', async () => {
    merge.mockRejectedValueOnce(new TypeError('fetch failed'));
    renderWithProviders(<CartSessionSync />);

    emit('SIGNED_IN', 'u1');
    await waitFor(() => expect(merge).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(sessionStorage.getItem('cart:merged-user')).toBeNull());

    emit('SIGNED_IN', 'u1');
    await waitFor(() => expect(merge).toHaveBeenCalledTimes(2));
  });
});
