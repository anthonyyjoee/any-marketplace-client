'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { orderKeys } from '../admin-orders.constants';
import { storeOrder } from '../order-cache';
import {
  cancelOrder,
  changeOrderStatus,
  changeOrdersStatus,
  refundOrder,
  resetDownloads,
  saveOrderNotes,
  shipOrder,
} from '../orders.api';
import type { AdminSetStatus, RefundOrderBody, ShipOrderBody } from '../orders.api';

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

export function useShipOrder(number: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ShipOrderBody) => shipOrder(number, body),
    onSuccess: (order) => storeOrder(queryClient, order),
  });
}

export function useCancelOrder(number: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => cancelOrder(number),
    onSuccess: (order) => storeOrder(queryClient, order),
  });
}

export function useRefundOrder(number: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: RefundOrderBody) => refundOrder(number, body),
    onSuccess: (order) => storeOrder(queryClient, order),
  });
}

export function useResetDownloads(number: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => resetDownloads(number, itemId),
    onSuccess: (order) => storeOrder(queryClient, order),
  });
}

/** Resolves with what happened to each order; every order page and list is fetched again. */
export function useChangeOrdersStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ numbers, status }: { numbers: readonly string[]; status: AdminSetStatus }) =>
      changeOrdersStatus(numbers, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all }),
  });
}
