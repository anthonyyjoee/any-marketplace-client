'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { customerKeys } from '../admin-customers.constants';
import { fetchCustomer, fetchCustomers } from '../customers.api';
import type { CustomerListQuery } from '../customers.api';

/** One page of customers. The previous page stays on screen while the next one loads. */
export function useCustomers(query: CustomerListQuery) {
  return useQuery({
    queryKey: customerKeys.list(query),
    queryFn: () => fetchCustomers(query),
    placeholderData: keepPreviousData,
  });
}

/** A customer with their addresses and latest orders. */
export function useCustomer(id: string) {
  return useQuery({ queryKey: customerKeys.detail(id), queryFn: () => fetchCustomer(id) });
}
