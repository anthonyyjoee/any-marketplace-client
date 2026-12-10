import type { QueryClient } from '@tanstack/react-query';

import { orderKeys } from './admin-orders.constants';
import type { AdminOrder } from './orders.api';

/** After a write that returns the order: its page shows the answer, and the lists refetch. */
export function storeOrder(queryClient: QueryClient, order: AdminOrder): Promise<void> {
  queryClient.setQueryData(orderKeys.detail(order.number), order);
  return queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
}
