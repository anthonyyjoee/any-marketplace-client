import type { QueryClient } from '@tanstack/react-query';

import { productKeys } from './admin-products.constants';
import type { AdminProduct } from './products.api';

/**
 * After a write that returns the product: the product's page shows the answer at once, and every
 * list (whose prices, stock and names may have changed) is fetched again.
 */
export function storeProduct(queryClient: QueryClient, product: AdminProduct): Promise<void> {
  queryClient.setQueryData(productKeys.detail(product.id), product);
  return queryClient.invalidateQueries({ queryKey: productKeys.lists() });
}

/** After a write that answers without the product (a delete): fetch it and the lists again. */
export async function refreshProduct(queryClient: QueryClient, id: string): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: productKeys.detail(id) }),
    queryClient.invalidateQueries({ queryKey: productKeys.lists() }),
  ]);
}
