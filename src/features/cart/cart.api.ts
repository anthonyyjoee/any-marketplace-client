import type { Locale } from '@/i18n/routing';
import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';

import type { Cart } from './cart.types';

// The guest cart travels in the API's `cart_token` cookie (browserApi sends cookies); a signed-in
// customer's cart is found from the access token. Every call answers with the whole cart.

export async function fetchCart(locale: Locale): Promise<Cart> {
  const { data } = await unwrap(browserApi.GET('/api/v1/cart', { params: { query: { locale } } }));
  return data;
}

export async function addCartItem(
  locale: Locale,
  item: { variantId: string; quantity: number },
): Promise<Cart> {
  const { data } = await unwrap(
    browserApi.POST('/api/v1/cart/items', { params: { query: { locale } }, body: item }),
  );
  return data;
}

export async function updateCartItem(locale: Locale, id: string, quantity: number): Promise<Cart> {
  const { data } = await unwrap(
    browserApi.PATCH('/api/v1/cart/items/{id}', {
      params: { path: { id }, query: { locale } },
      body: { quantity },
    }),
  );
  return data;
}

export async function removeCartItem(locale: Locale, id: string): Promise<Cart> {
  const { data } = await unwrap(
    browserApi.DELETE('/api/v1/cart/items/{id}', { params: { path: { id }, query: { locale } } }),
  );
  return data;
}

/**
 * Moves the guest cart (the `cart_token` cookie) into the signed-in customer's cart and ends the
 * guest cart. Without a guest cart it just returns the customer's cart.
 */
export async function mergeGuestCart(locale: Locale): Promise<Cart> {
  const { data } = await unwrap(
    browserApi.POST('/api/v1/cart/merge', { params: { query: { locale } } }),
  );
  return data;
}
