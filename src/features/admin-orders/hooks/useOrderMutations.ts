'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { storeOrder } from '../order-cache';
import { changeOrderStatus, saveOrderNotes } from '../orders.api';
import type { AdminSetStatus } from '../orders.api';

export function useChangeOrderStatus(number: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: AdminSetStatus) => changeOrderStatus(number, status),
    onSuccess: (order) => storeOrder(queryClient, order),
  });
}

export function useSaveOrderNotes(number: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notes: string) => saveOrderNotes(number, notes),
    onSuccess: (order) => storeOrder(queryClient, order),
  });
}
