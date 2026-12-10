import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import type { components, paths } from '@/types/api';

export type AdminOrderListItem = components['schemas']['AdminOrderListItem'];
export type OrderListQuery = NonNullable<
  paths['/api/v1/admin/orders']['get']['parameters']['query']
>;
export type OrderPage = {
  data: AdminOrderListItem[];
  meta: components['schemas']['PageMeta'];
};

const PATH = '/api/v1/admin/orders';

export async function fetchOrders(query: OrderListQuery): Promise<OrderPage> {
  return unwrap(browserApi.GET(PATH, { params: { query } }));
}
