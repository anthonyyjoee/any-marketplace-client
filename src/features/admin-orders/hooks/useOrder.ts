'use client';

import { useQuery } from '@tanstack/react-query';

import { orderKeys } from '../admin-orders.constants';
import { fetchOrder, fetchPackingSlip } from '../orders.api';

/** An order with its items, payment, refunds and history. */
export function useOrder(number: string) {
  return useQuery({ queryKey: orderKeys.detail(number), queryFn: () => fetchOrder(number) });
}

/** The order's packing slip; fetched fresh each time, as the notes or tracking may change. */
export function usePackingSlip(number: string) {
  return useQuery({
    queryKey: orderKeys.packingSlip(number),
    queryFn: () => fetchPackingSlip(number),
    staleTime: 0,
  });
}
