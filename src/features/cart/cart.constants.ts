import type { Locale } from '@/i18n/routing';

/** Every cached cart, in any language. */
export const CART_QUERY_ROOT = ['cart'] as const;

/** The cart with names and slugs in one language. */
export function cartQueryKey(locale: Locale) {
  return [...CART_QUERY_ROOT, locale] as const;
}

/** The most of one variant a cart line holds (the API's limit too). */
export const MAX_LINE_QUANTITY = 99;
