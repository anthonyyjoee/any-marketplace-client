'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import { useLocale } from 'next-intl';

import type { Locale } from '@/i18n/routing';

import { addCartItem, removeCartItem, updateCartItem } from '../cart.api';
import { CART_QUERY_ROOT, cartQueryKey } from '../cart.constants';
import type { Cart } from '../cart.types';

/**
 * Stores the cart the API answered with, and marks the other language's copy stale (its names
 * and slugs differ, so it is fetched again when needed).
 */
export function storeCart(queryClient: QueryClient, locale: Locale, cart: Cart): void {
  queryClient.setQueryData(cartQueryKey(locale), cart);
  void queryClient.invalidateQueries({
    queryKey: CART_QUERY_ROOT,
    predicate: (query) => query.queryKey[1] !== locale,
  });
}

/** Adds a quantity of a variant; the API adds it to a line already holding that variant. */
export function useAddToCart() {
  const queryClient = useQueryClient();
  const locale = useLocale();
  return useMutation({
    mutationFn: (item: { variantId: string; quantity: number }) => addCartItem(locale, item),
    onSuccess: (cart) => storeCart(queryClient, locale, cart),
  });
}

/** Sets a line's quantity (1 up to the line's maxQuantity). */
export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  const locale = useLocale();
  return useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      updateCartItem(locale, id, quantity),
    onSuccess: (cart) => storeCart(queryClient, locale, cart),
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  const locale = useLocale();
  return useMutation({
    mutationFn: (id: string) => removeCartItem(locale, id),
    onSuccess: (cart) => storeCart(queryClient, locale, cart),
  });
}
