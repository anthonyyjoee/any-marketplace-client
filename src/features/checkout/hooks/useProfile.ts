'use client';

import { useQuery } from '@tanstack/react-query';

import { fetchProfile } from '../checkout.api';
import { PROFILE_QUERY_KEY } from '../checkout.constants';

/** The signed-in customer's profile (null for a guest), to fill in their details. */
export function useProfile() {
  return useQuery({ queryKey: PROFILE_QUERY_KEY, queryFn: fetchProfile });
}
