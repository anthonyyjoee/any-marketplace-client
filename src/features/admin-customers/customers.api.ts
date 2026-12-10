import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import type { components, paths } from '@/types/api';

export type AdminCustomer = components['schemas']['AdminCustomer'];
export type AdminCustomerListItem = components['schemas']['AdminCustomerListItem'];
export type CustomerListQuery = NonNullable<
  paths['/api/v1/admin/customers']['get']['parameters']['query']
>;
export type CustomerPage = {
  data: AdminCustomerListItem[];
  meta: components['schemas']['PageMeta'];
};

export async function fetchCustomers(query: CustomerListQuery): Promise<CustomerPage> {
  return unwrap(browserApi.GET('/api/v1/admin/customers', { params: { query } }));
}

export async function fetchCustomer(id: string): Promise<AdminCustomer> {
  const { data } = await unwrap(
    browserApi.GET('/api/v1/admin/customers/{id}', { params: { path: { id } } }),
  );
  return data;
}
