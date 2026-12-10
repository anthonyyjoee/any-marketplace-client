'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { fetchOrderStatus } from '../checkout.api';
import {
  STATUS_POLL_FAST_FOR_MS,
  STATUS_POLL_FAST_MS,
  STATUS_POLL_SLOW_MS,
  orderStatusQueryKey,
} from '../checkout.constants';

/**
 * The order's status, asked again while it waits for payment (CHK-4): Xendit's callback can reach
 * the API a little after the customer is back. Once paid or cancelled, it stops asking.
 */
export function useOrderStatus(token: string) {
  const [startedAt] = useState(() => Date.now());
  return useQuery({
    queryKey: orderStatusQueryKey(token),
    queryFn: () => fetchOrderStatus(token),
    refetchInterval: (query) => {
      if (query.state.data?.status !== 'pending_payment') return false;
      return Date.now() - startedAt < STATUS_POLL_FAST_FOR_MS
        ? STATUS_POLL_FAST_MS
        : STATUS_POLL_SLOW_MS;
    },
  });
}
