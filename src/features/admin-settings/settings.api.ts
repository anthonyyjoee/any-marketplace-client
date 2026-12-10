import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import type { components } from '@/types/api';

export type AdminShippingSettings = components['schemas']['AdminShippingSettings'];
export type ShippingSettingsInput = components['schemas']['ShippingSettings'];
export type ShippingOrigin = components['schemas']['ShippingOrigin'];

const SHIPPING_PATH = '/api/v1/admin/settings/shipping';

export async function fetchShippingSettings(): Promise<AdminShippingSettings> {
  const { data } = await unwrap(browserApi.GET(SHIPPING_PATH));
  return data;
}

export async function saveShippingSettings(
  input: ShippingSettingsInput,
): Promise<AdminShippingSettings> {
  const { data } = await unwrap(browserApi.PUT(SHIPPING_PATH, { body: input }));
  return data;
}
