'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchShippingRates, searchDestinations } from '../checkout.api';
import type { ShippingDestination } from '../checkout.api';
import { DESTINATION_MIN_QUERY, shippingQueryKeys } from '../checkout.constants';

/** Places matching what the customer typed, once it is long enough to search. */
export function useDestinations(q: string) {
  return useQuery({
    queryKey: shippingQueryKeys.destinations(q),
    queryFn: () => searchDestinations(q),
    enabled: q.length >= DESTINATION_MIN_QUERY,
    placeholderData: keepPreviousData,
    staleTime: Infinity,
  });
}

/** The services that ship the cart to the chosen place. */
export function useShippingRates(destination: ShippingDestination | null, weightG: number) {
  return useQuery({
    queryKey: shippingQueryKeys.rates(destination?.id ?? 0, weightG),
    queryFn: () => fetchShippingRates(destination as ShippingDestination, weightG),
    enabled: destination !== null,
  });
}
