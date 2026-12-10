'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { contentKeys } from '../admin-content.constants';
import {
  fetchLandingContent,
  fetchProductNames,
  saveLandingContent,
  searchProducts,
} from '../content.api';

export function useLandingContent() {
  return useQuery({ queryKey: contentKeys.landing, queryFn: fetchLandingContent });
}

/** Saves both languages; the API's answer replaces the cached content. */
export function useSaveLandingContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveLandingContent,
    onSuccess: (saved) => queryClient.setQueryData(contentKeys.landing, saved),
  });
}

/** Products on sale matching the search; nothing until something is typed. */
export function useProductSearch(q: string) {
  return useQuery({
    queryKey: contentKeys.productSearch(q),
    queryFn: () => searchProducts(q),
    enabled: q !== '',
  });
}

/** Names of the featured products still on sale. */
export function useProductNames(ids: readonly string[]) {
  return useQuery({ queryKey: contentKeys.featured(ids), queryFn: () => fetchProductNames(ids) });
}
