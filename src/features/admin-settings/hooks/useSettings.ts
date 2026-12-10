'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { SHIPPING_SETTINGS_QUERY_KEY, STORE_SETTINGS_QUERY_KEY } from '../admin-settings.constants';
import {
  fetchShippingSettings,
  fetchStoreSettings,
  saveShippingSettings,
  saveStoreSettings,
} from '../settings.api';
import type { ShippingSettingsInput, StoreSettingsInput } from '../settings.api';

export function useShippingSettings() {
  return useQuery({ queryKey: SHIPPING_SETTINGS_QUERY_KEY, queryFn: fetchShippingSettings });
}

/** Saves the settings; the API's answer replaces the cached ones. */
export function useSaveShippingSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ShippingSettingsInput) => saveShippingSettings(input),
    onSuccess: (saved) => queryClient.setQueryData(SHIPPING_SETTINGS_QUERY_KEY, saved),
  });
}

export function useStoreSettings() {
  return useQuery({ queryKey: STORE_SETTINGS_QUERY_KEY, queryFn: fetchStoreSettings });
}

/** Saves the store profile and email sender; the API's answer replaces the cached ones. */
export function useSaveStoreSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: StoreSettingsInput) => saveStoreSettings(input),
    onSuccess: (saved) => queryClient.setQueryData(STORE_SETTINGS_QUERY_KEY, saved),
  });
}
