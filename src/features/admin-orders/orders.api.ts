import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import type { components, paths } from '@/types/api';

export type AdminOrder = components['schemas']['AdminOrder'];
export type AdminOrderListItem = components['schemas']['AdminOrderListItem'];
export type AdminSetStatus = components['schemas']['ChangeOrderStatusRequest']['status'];
export type ShipOrderBody = components['schemas']['ShipOrderRequest'];
export type RefundOrderBody = components['schemas']['RefundOrderRequest'];
export type PackingSlip = components['schemas']['PackingSlip'];
export type StatusChangeResult =
  components['schemas']['ChangeOrdersStatusResult']['results'][number];
export type OrderListQuery = NonNullable<
  paths['/api/v1/admin/orders']['get']['parameters']['query']
>;
export type OrderPage = {
  data: AdminOrderListItem[];
  meta: components['schemas']['PageMeta'];
};

const PATH = '/api/v1/admin/orders';
const NUMBER_PATH = '/api/v1/admin/orders/{number}';

const at = (number: string) => ({ params: { path: { number } } });

export async function fetchOrders(query: OrderListQuery): Promise<OrderPage> {
  return unwrap(browserApi.GET(PATH, { params: { query } }));
}

export async function fetchOrder(number: string): Promise<AdminOrder> {
  const { data } = await unwrap(browserApi.GET(NUMBER_PATH, at(number)));
  return data;
}

/** Moves the order on (processing, delivered, completed); returns it as it is now. */
export async function changeOrderStatus(
  number: string,
  status: AdminSetStatus,
): Promise<AdminOrder> {
  const { data } = await unwrap(
    browserApi.PATCH(`${NUMBER_PATH}/status`, { ...at(number), body: { status } }),
  );
  return data;
}

/** Moves each order given on its own; says what happened to each, in the same order. */
export async function changeOrdersStatus(
  numbers: readonly string[],
  status: AdminSetStatus,
): Promise<StatusChangeResult[]> {
  const { data } = await unwrap(
    browserApi.POST('/api/v1/admin/orders/status', { body: { numbers: [...numbers], status } }),
  );
  return data.results;
}

/** Replaces the internal notes; empty removes them. Returns the order. */
export async function saveOrderNotes(number: string, notes: string): Promise<AdminOrder> {
  const { data } = await unwrap(
    browserApi.PUT(`${NUMBER_PATH}/notes`, { ...at(number), body: { notes } }),
  );
  return data;
}

/** Hands the order to the courier with its tracking number; the customer is emailed. */
export async function shipOrder(number: string, body: ShipOrderBody): Promise<AdminOrder> {
  const { data } = await unwrap(browserApi.POST(`${NUMBER_PATH}/ship`, { ...at(number), body }));
  return data;
}

/** Cancels an unpaid order; its stock goes back. Returns the order. */
export async function cancelOrder(number: string): Promise<AdminOrder> {
  const { data } = await unwrap(browserApi.POST(`${NUMBER_PATH}/cancel`, at(number)));
  return data;
}

/**
 * Refunds all or part of a paid order through the payment provider, or records a refund the
 * store paid by bank transfer. Returns the order with the refund.
 */
export async function refundOrder(number: string, body: RefundOrderBody): Promise<AdminOrder> {
  const { data } = await unwrap(browserApi.POST(`${NUMBER_PATH}/refunds`, { ...at(number), body }));
  return data;
}

/** What goes in the parcel and where it goes, for the packing slip. */
export async function fetchPackingSlip(number: string): Promise<PackingSlip> {
  const { data } = await unwrap(browserApi.GET(`${NUMBER_PATH}/packing-slip`, at(number)));
  return data;
}

/** Gives a file item all its downloads back. Returns the order. */
export async function resetDownloads(number: string, itemId: string): Promise<AdminOrder> {
  const { data } = await unwrap(
    browserApi.POST(`${NUMBER_PATH}/items/{itemId}/downloads/reset`, {
      params: { path: { number, itemId } },
    }),
  );
  return data;
}
