'use client';

import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';

import { fetchCart } from '../cart.api';
import { cartQueryKey } from '../cart.constants';

/** The visitor's cart, with prices and stock as they are now. */
export function useCart() {
  const locale = useLocale();
  return useQuery({ queryKey: cartQueryKey(locale), queryFn: () => fetchCart(locale) });
}
