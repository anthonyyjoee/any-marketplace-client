'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import {
  PageHeader,
  PAGE_PARAM,
  SEARCH_PARAM,
  SearchBox,
  SORT_PARAM,
  TablePagination,
  useTableParams,
} from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';

import {
  CUSTOMER_SORTS,
  CUSTOMERS_PAGE_SIZE,
  DEFAULT_CUSTOMER_SORT,
  SEARCH_MAX_LENGTH,
} from '../admin-customers.constants';
import type { CustomerListQuery } from '../customers.api';
import { useCustomers } from '../hooks/useCustomers';
import { CustomerTable } from './CustomerTable';

/** The customers page (ADM-5): accounts, searchable and sortable, read-only. */
export function CustomerList() {
  const t = useTranslations('admin.customers');
  const common = useTranslations('admin.form');
  const messages = useTranslations();
  const params = useTableParams({ sorts: CUSTOMER_SORTS });
  const search = params.get(SEARCH_PARAM).trim().slice(0, SEARCH_MAX_LENGTH);
  const query: CustomerListQuery = {
    page: params.page,
    pageSize: CUSTOMERS_PAGE_SIZE,
    sort: params.sort ?? DEFAULT_CUSTOMER_SORT,
    ...(search && { q: search }),
  };
  const customers = useCustomers(query);
  const meta = customers.data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} description={t('description')} />
      <SearchBox
        label={t('search')}
        defaultValue={search}
        onSearch={(q) => params.update({ [SEARCH_PARAM]: q })}
      />
      {customers.error ? (
        <FormAlert className="flex flex-wrap items-center justify-between gap-2">
          {messages(errorMessageKey(customers.error))}
          <Button size="sm" variant="outline" onClick={() => void customers.refetch()}>
            {common('retry')}
          </Button>
        </FormAlert>
      ) : null}
      <CustomerTable
        rows={customers.data?.data}
        sort={query.sort ?? DEFAULT_CUSTOMER_SORT}
        onSortChange={(sort) => params.update({ [SORT_PARAM]: sort })}
      />
      {meta ? (
        <TablePagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          onPageChange={(page) => params.update({ [PAGE_PARAM]: String(page) })}
        />
      ) : null}
    </div>
  );
}
