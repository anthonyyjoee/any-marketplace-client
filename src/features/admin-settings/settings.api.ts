import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import type { components } from '@/types/api';

export type AdminShippingSettings = components['schemas']['AdminShippingSettings'];
export type ShippingSettingsInput = components['schemas']['ShippingSettings'];
export type ShippingOrigin = components['schemas']['ShippingOrigin'];
export type AdminStoreSettings = components['schemas']['AdminStoreSettings'];
export type StoreSettingsInput = components['schemas']['StoreSettings'];

const SHIPPING_PATH = '/api/v1/admin/settings/shipping';
const STORE_PATH = '/api/v1/admin/settings/store';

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

export async function fetchStoreSettings(): Promise<AdminStoreSettings> {
  const { data } = await unwrap(browserApi.GET(STORE_PATH));
  return data;
}

export async function saveStoreSettings(input: StoreSettingsInput): Promise<AdminStoreSettings> {
  const { data } = await unwrap(browserApi.PUT(STORE_PATH, { body: input }));
  return data;
}
