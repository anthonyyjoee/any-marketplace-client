'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { orderKeys } from '../admin-orders.constants';
import { fetchOrders } from '../orders.api';
import type { OrderListQuery } from '../orders.api';

/** One page of the order list. The previous page stays on screen while the next one loads. */
export function useOrders(query: OrderListQuery) {
  return useQuery({
    queryKey: orderKeys.list(query),
    queryFn: () => fetchOrders(query),
    placeholderData: keepPreviousData,
  });
}
