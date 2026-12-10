import type { AdminOrderListItem, AdminSetStatus, OrderListQuery } from './orders.api';

export type OrderStatus = AdminOrderListItem['status'];
export const ORDER_STATUSES = [
  'pending_payment',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'completed',
  'cancelled',
  'refunded',
] as const satisfies readonly OrderStatus[];

/** What an admin can move many orders to at once, as on an order's own page. */
export const BULK_STATUSES = [
  'processing',
  'delivered',
  'completed',
] as const satisfies readonly AdminSetStatus[];
/** Orders that may still move to one of them; the others get no checkbox. */
export const MOVABLE_STATUSES = [
  'paid',
  'processing',
  'shipped',
  'delivered',
] as const satisfies readonly OrderStatus[];

/** `physical`: something to ship; `digital`: nothing to ship. */
export const ORDER_TYPES = ['physical', 'digital'] as const satisfies readonly NonNullable<
  OrderListQuery['type']
>[];

/** The list's sorts, as the API names them; without one it shows the newest orders first. */
export const ORDER_SORTS = [
  'createdAt:desc',
  'createdAt:asc',
  'total:desc',
  'total:asc',
] as const satisfies readonly NonNullable<OrderListQuery['sort']>[];
export const DEFAULT_ORDER_SORT = 'createdAt:desc';

export const ORDERS_PAGE_SIZE = 20;
/** The API refuses longer searches. */
export const SEARCH_MAX_LENGTH = 100;
/** URL keys of the list's filters, next to the shared page, sort and search keys. */
export const STATUS_PARAM = 'status';
export const TYPE_PARAM = 'type';
export const FROM_PARAM = 'from';
export const TO_PARAM = 'to';
export const CUSTOMER_PARAM = 'customerId';

/** The API keeps up to this many characters of internal notes. */
export const NOTES_MAX_LENGTH = 2000;

/** The API's tracking numbers (resi): letters, digits and dashes, up to 50. */
export const TRACKING_NO_MAX_LENGTH = 50;
export const TRACKING_NO_PATTERN = /^[A-Za-z0-9-]+$/;
export const COURIER_SERVICE_MAX_LENGTH = 50;

/** How a refund is paid: back through the payment provider, or by the store's bank transfer. */
export const REFUND_METHODS = ['provider', 'manual_bank_transfer'] as const;
export const REFUND_REASON_MAX_LENGTH = 500;
export const TRANSFER_REF_MAX_LENGTH = 100;

/** What checkout records as the courier when the order paid the flat rate. */
export const FLAT_RATE_COURIER = 'flat';

/** TanStack Query keys: every list under `lists()`, so one write can refresh them all. */
export const orderKeys = {
  all: ['admin', 'orders'] as const,
  lists: () => [...orderKeys.all, 'list'] as const,
  list: (query: OrderListQuery) => [...orderKeys.lists(), query] as const,
  detail: (number: string) => [...orderKeys.all, 'detail', number] as const,
  packingSlip: (number: string) => [...orderKeys.all, 'packing-slip', number] as const,
};
