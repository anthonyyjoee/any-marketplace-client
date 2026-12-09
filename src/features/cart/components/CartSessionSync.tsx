'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import { useEffect } from 'react';

import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

import { mergeGuestCart } from '../cart.api';
import { CART_QUERY_ROOT } from '../cart.constants';
import { storeCart } from '../hooks/useCartMutations';

/** Which user this tab has already merged the guest cart for. */
const MERGED_KEY = 'cart:merged-user';

/**
 * Keeps the cart in step with sign-in. When a customer signs in (or a page loads already signed
 * in, as after Google sign-in), the guest cart is merged into theirs once per tab; signing out
 * drops the cached cart, since the guest cart is a different one.
 */
export function CartSessionSync() {
  const queryClient = useQueryClient();
  const locale = useLocale();

  useEffect(() => {
    const { data } = getSupabaseBrowserClient().auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        sessionStorage.removeItem(MERGED_KEY);
        queryClient.removeQueries({ queryKey: CART_QUERY_ROOT });
        return;
      }
      const userId = session?.user.id;
      if (!userId || (event !== 'SIGNED_IN' && event !== 'INITIAL_SESSION')) return;
      if (sessionStorage.getItem(MERGED_KEY) === userId) return;
      sessionStorage.setItem(MERGED_KEY, userId);
      // Supabase asks not to call it (the API client reads the session) inside this callback.
      setTimeout(() => {
        mergeGuestCart(locale).then(
          (cart) => storeCart(queryClient, locale, cart),
          // Try again on the next sign-in event; the guest cart is still there.
          () => sessionStorage.removeItem(MERGED_KEY),
        );
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient, locale]);

  return null;
}
