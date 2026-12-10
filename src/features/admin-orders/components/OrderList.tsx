'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import {
  BulkActionBar,
  ConfirmDialog,
  DateFilter,
  FilterSelect,
  PageHeader,
  PAGE_PARAM,
  SEARCH_PARAM,
  SearchBox,
  SORT_PARAM,
  TablePagination,
  useRowSelection,
  useTableParams,
} from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';

import {
  BULK_STATUSES,
  CUSTOMER_PARAM,
  DEFAULT_ORDER_SORT,
  FROM_PARAM,
  MOVABLE_STATUSES,
  ORDER_SORTS,
  ORDER_STATUSES,
  ORDER_TYPES,
  STATUS_PARAM,
  TO_PARAM,
  TYPE_PARAM,
} from '../admin-orders.constants';
import { useChangeOrdersStatus } from '../hooks/useOrderMutations';
import { useOrders } from '../hooks/useOrders';
import { toOrderListQuery } from '../list-filters';
import type { AdminSetStatus, StatusChangeResult } from '../orders.api';
import { BulkStatusResults } from './BulkStatusResults';
import { OrderTable } from './OrderTable';

const isMovable = (status: string) => (MOVABLE_STATUSES as readonly string[]).includes(status);

/**
 * The orders page: search, filters by status, contents and day, and pages in the URL; the ticked
 * orders can be moved on together.
 */
export function OrderList() {
  const t = useTranslations('admin.orders');
  const common = useTranslations('admin.form');
  const messages = useTranslations();
  const params = useTableParams({ sorts: ORDER_SORTS });
  const query = toOrderListQuery({
    page: params.page,
    sort: params.sort,
    q: params.get(SEARCH_PARAM),
    status: params.get(STATUS_PARAM),
    type: params.get(TYPE_PARAM),
    from: params.get(FROM_PARAM),
    to: params.get(TO_PARAM),
    customerId: params.get(CUSTOMER_PARAM),
  });
  const orders = useOrders(query);
  const meta = orders.data?.meta;
  const selection = useRowSelection(JSON.stringify(query));
  const changeMany = useChangeOrdersStatus();
  const [moving, setMoving] = useState<AdminSetStatus | null>(null);
  const [results, setResults] = useState<StatusChangeResult[] | null>(null);
  const actions = useTranslations('admin.orders.detail.actions');

  function moveSelected(status: AdminSetStatus) {
    changeMany.mutate(
      { numbers: [...selection.selected], status },
      {
        onSuccess: (answer) => {
          setResults(answer);
          setMoving(null);
          selection.clear();
        },
      },
    );
  }

  function closeMove() {
    changeMany.reset();
    setMoving(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} description={t('description')} />
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
        <SearchBox
          label={t('search')}
          defaultValue={query.q ?? ''}
          onSearch={(q) => params.update({ [SEARCH_PARAM]: q })}
        />
        <FilterSelect
          id="order-status"
          label={t('filters.status')}
          value={query.status ?? ''}
          options={[
            { value: '', label: t('filters.allStatuses') },
            ...ORDER_STATUSES.map((value) => ({ value, label: t(`status.${value}`) })),
          ]}
          onChange={(value) => params.update({ [STATUS_PARAM]: value })}
        />
        <FilterSelect
          id="order-type"
          label={t('filters.type')}
          value={query.type ?? ''}
          options={[
            { value: '', label: t('filters.allTypes') },
            ...ORDER_TYPES.map((value) => ({ value, label: t(`filters.types.${value}`) })),
          ]}
          onChange={(value) => params.update({ [TYPE_PARAM]: value })}
        />
        <DateFilter
          id="order-from"
          label={t('filters.from')}
          value={query.from ?? ''}
          onChange={(value) => params.update({ [FROM_PARAM]: value })}
        />
        <DateFilter
          id="order-to"
          label={t('filters.to')}
          value={query.to ?? ''}
          onChange={(value) => params.update({ [TO_PARAM]: value })}
        />
        {query.customerId ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => params.update({ [CUSTOMER_PARAM]: null })}
          >
            <X aria-hidden />
            {t('filters.clearCustomer')}
          </Button>
        ) : null}
      </div>
      {orders.error ? (
        <FormAlert className="flex flex-wrap items-center justify-between gap-2">
          {messages(errorMessageKey(orders.error))}
          <Button size="sm" variant="outline" onClick={() => void orders.refetch()}>
            {common('retry')}
          </Button>
        </FormAlert>
      ) : null}
      {results ? <BulkStatusResults results={results} /> : null}
      <BulkActionBar count={selection.selected.size} onClear={selection.clear}>
        {BULK_STATUSES.map((status) => (
          <Button
            key={status}
            size="sm"
            variant="outline"
            onClick={() => {
              setResults(null);
              setMoving(status);
            }}
          >
            {actions(`to.${status}`)}
          </Button>
        ))}
      </BulkActionBar>
      <OrderTable
        rows={orders.data?.data}
        selection={{
          selected: selection.selected,
          onChange: selection.setSelected,
          rowLabel: (order) => t('table.select', { number: order.number }),
          canSelect: (order) => isMovable(order.status),
        }}
        sort={query.sort ?? DEFAULT_ORDER_SORT}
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
      {moving ? (
        <ConfirmDialog
          title={t(`bulkStatus.title.${moving}`, { count: selection.selected.size })}
          description={t('bulkStatus.description')}
          confirmLabel={actions(`to.${moving}`)}
          pendingLabel={actions('saving')}
          confirmVariant="default"
          isPending={changeMany.isPending}
          error={changeMany.error}
          onConfirm={() => moveSelected(moving)}
          onClose={closeMove}
        />
      ) : null}
    </div>
  );
}
