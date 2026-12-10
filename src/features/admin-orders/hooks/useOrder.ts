'use client';

import { useQuery } from '@tanstack/react-query';

import { orderKeys } from '../admin-orders.constants';
import { fetchOrder } from '../orders.api';

/** An order with its items, payment, refunds and history. */
export function useOrder(number: string) {
  return useQuery({ queryKey: orderKeys.detail(number), queryFn: () => fetchOrder(number) });
}
