'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';

import { fetchLibrary } from '../account.api';
import { accountQueryKeys } from '../account.constants';

export function useLibrary(page: number) {
  const locale = useLocale();
  return useQuery({
    queryKey: accountQueryKeys.library(locale, page),
    queryFn: () => fetchLibrary(locale, page),
    placeholderData: keepPreviousData,
  });
}
