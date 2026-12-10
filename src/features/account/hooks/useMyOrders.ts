'use client';

import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';

import { fetchInvoice, fetchMyOrder, fetchMyOrders } from '../account.api';
import { accountQueryKeys } from '../account.constants';
import { saveFile } from '../save-file';

export function useMyOrders(page: number) {
  const locale = useLocale();
  return useQuery({
    queryKey: accountQueryKeys.orders(locale, page),
    queryFn: () => fetchMyOrders(locale, page),
    placeholderData: keepPreviousData,
  });
}

export function useMyOrder(number: string) {
  const locale = useLocale();
  return useQuery({
    queryKey: accountQueryKeys.order(locale, number),
    queryFn: () => fetchMyOrder(locale, number),
  });
}

/** Downloads the order's invoice as `<number>.pdf`. */
export function useDownloadInvoice() {
  return useMutation({
    mutationFn: async (number: string) => saveFile(await fetchInvoice(number), `${number}.pdf`),
  });
}
