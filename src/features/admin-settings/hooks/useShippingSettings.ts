'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { SHIPPING_SETTINGS_QUERY_KEY } from '../admin-settings.constants';
import { fetchShippingSettings, saveShippingSettings } from '../settings.api';
import type { ShippingSettingsInput } from '../settings.api';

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
