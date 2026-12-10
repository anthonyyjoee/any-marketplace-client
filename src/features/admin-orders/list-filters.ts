import {
  DEFAULT_ORDER_SORT,
  ORDER_STATUSES,
  ORDER_TYPES,
  ORDERS_PAGE_SIZE,
  SEARCH_MAX_LENGTH,
} from './admin-orders.constants';
import type { OrderListQuery } from './orders.api';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const findIn = <T extends string>(values: readonly T[], value: string) =>
  values.find((item) => item === value);

export type OrderListParams = {
  page: number;
  sort: OrderListQuery['sort'];
  q: string;
  status: string;
  type: string;
  from: string;
  to: string;
  customerId: string;
};

/** The API query for the list's URL; a value the API would refuse is left out. */
export function toOrderListQuery(params: OrderListParams): OrderListQuery {
  const q = params.q.trim().slice(0, SEARCH_MAX_LENGTH);
  const status = findIn(ORDER_STATUSES, params.status);
  const type = findIn(ORDER_TYPES, params.type);
  return {
    page: params.page,
    pageSize: ORDERS_PAGE_SIZE,
    sort: params.sort ?? DEFAULT_ORDER_SORT,
    ...(q && { q }),
    ...(status && { status }),
    ...(type && { type }),
    ...(DAY.test(params.from) && { from: params.from }),
    ...(DAY.test(params.to) && { to: params.to }),
    ...(UUID.test(params.customerId) && { customerId: params.customerId }),
  };
}
