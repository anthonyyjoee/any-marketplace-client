'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { PAGE_PARAM, parsePage, SORT_PARAM, withChanges } from '../table-params';

/**
 * A list's page, sort and filters, kept in the URL so a filtered list can be shared and survives
 * a reload. `sorts` are the API's sort values the list allows; any other value in the URL is
 * ignored rather than sent.
 */
export function useTableParams<Sort extends string>({ sorts }: { sorts: readonly Sort[] }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const sortParam = searchParams.get(SORT_PARAM);

  function update(changes: Record<string, string | null>) {
    const query = withChanges(new URLSearchParams(searchParams), changes).toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return {
    page: parsePage(searchParams.get(PAGE_PARAM)),
    sort: sorts.find((sort) => sort === sortParam),
    /** A filter's value from the URL; empty when not set. */
    get: (key: string) => searchParams.get(key) ?? '',
    update,
  };
}
