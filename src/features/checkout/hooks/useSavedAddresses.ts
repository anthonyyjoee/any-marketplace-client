'use client';

import { useQuery } from '@tanstack/react-query';

import { fetchSavedAddresses } from '../checkout.api';
import { SAVED_ADDRESSES_QUERY_KEY } from '../checkout.constants';

/** The signed-in customer's saved addresses, to ship to one; not asked for a guest. */
export function useSavedAddresses(isSignedIn: boolean) {
  return useQuery({
    queryKey: SAVED_ADDRESSES_QUERY_KEY,
    queryFn: fetchSavedAddresses,
    enabled: isSignedIn,
  });
}
