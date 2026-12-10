import type { Locale } from '@/i18n/routing';
import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';

import { ORDERS_PAGE_SIZE } from './account.constants';
import type { CustomerOrder, CustomerOrderListItem, PageMeta } from './account.types';

/** A page of the signed-in customer's orders, newest first. */
export async function fetchMyOrders(
  locale: Locale,
  page: number,
): Promise<{ data: CustomerOrderListItem[]; meta: PageMeta }> {
  return unwrap(
    browserApi.GET('/api/v1/me/orders', {
      params: { query: { locale, page, pageSize: ORDERS_PAGE_SIZE } },
    }),
  );
}

export async function fetchMyOrder(locale: Locale, number: string): Promise<CustomerOrder> {
  const { data } = await unwrap(
    browserApi.GET('/api/v1/me/orders/{number}', {
      params: { path: { number }, query: { locale } },
    }),
  );
  return data;
}

/** The order's PDF invoice; the request needs the customer's token, so it can't be a plain link. */
export async function fetchInvoice(number: string): Promise<Blob> {
  return unwrap<Blob>(
    browserApi.GET('/api/v1/me/orders/{number}/invoice', {
      params: { path: { number } },
      parseAs: 'blob',
    }),
  );
}
