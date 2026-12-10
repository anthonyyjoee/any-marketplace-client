import type { Locale } from '@/i18n/routing';

/** Orders per page of the history. */
export const ORDERS_PAGE_SIZE = 10;

export const accountQueryKeys = {
  orders: (locale: Locale, page: number) => ['orders', locale, page] as const,
  order: (locale: Locale, number: string) => ['orders', locale, 'detail', number] as const,
};

/** A tracking page that knows every Indonesian courier, for the order's tracking number. */
export function trackingUrl(trackingNo: string): string {
  return `https://cekresi.com/?noresi=${encodeURIComponent(trackingNo)}`;
}

/** The account's sections, in the order the navigation lists them. */
export const ACCOUNT_SECTIONS = [{ key: 'orders', href: '/account/orders' }] as const;
