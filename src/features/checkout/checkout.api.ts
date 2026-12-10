import type { Locale } from '@/i18n/routing';
import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';
import type { components } from '@/types/api';

export type Profile = components['schemas']['Profile'];

/** The signed-in customer's profile, or null for a guest. */
export async function fetchProfile(): Promise<Profile | null> {
  const { data: session } = await getSupabaseBrowserClient().auth.getSession();
  if (!session.session) return null;
  const { data } = await unwrap(browserApi.GET('/api/v1/me'));
  return data;
}

export type SavedAddress = components['schemas']['Address'];

/** The signed-in customer's address book, the default first. */
export async function fetchSavedAddresses(): Promise<SavedAddress[]> {
  const { data } = await unwrap(browserApi.GET('/api/v1/me/addresses'));
  return data;
}

export type ShippingDestination = components['schemas']['ShippingDestination'];
export type ShippingRates = components['schemas']['ShippingRates'];
export type ShippingRate = components['schemas']['ShippingRate'];

/** Places matching part of a kelurahan, kecamatan or city name, or a postal code; at most 10. */
export async function searchDestinations(q: string): Promise<ShippingDestination[]> {
  const { data } = await unwrap(
    browserApi.GET('/api/v1/shipping/destinations', { params: { query: { q } } }),
  );
  return data;
}

/** The services that ship this weight there, cheapest first. */
export async function fetchShippingRates(
  destination: Pick<ShippingDestination, 'id' | 'province' | 'city'>,
  weightG: number,
): Promise<ShippingRates> {
  const { data } = await unwrap(
    browserApi.POST('/api/v1/shipping/rates', {
      body: {
        destination: { id: destination.id, province: destination.province, city: destination.city },
        weightG,
      },
    }),
  );
  return data;
}

export type CheckoutRequest = components['schemas']['CheckoutRequest'];
export type CheckoutResult = components['schemas']['CheckoutResult'];

/**
 * Places the order and starts its payment. The same idempotency key returns the same order, so a
 * retry after a lost answer never orders twice.
 */
export async function placeOrder(
  locale: Locale,
  idempotencyKey: string,
  body: CheckoutRequest,
): Promise<CheckoutResult> {
  const { data } = await unwrap(
    browserApi.POST('/api/v1/checkout', {
      params: { query: { locale }, header: { 'idempotency-key': idempotencyKey } },
      body,
    }),
  );
  return data;
}

export type OrderStatus = components['schemas']['OrderStatus'];

/** Where an order stands, for the holder of the token checkout gave (paid, waiting, cancelled). */
export async function fetchOrderStatus(token: string): Promise<OrderStatus> {
  const { data } = await unwrap(
    browserApi.GET('/api/v1/orders/status/{token}', { params: { path: { token } } }),
  );
  return data;
}
