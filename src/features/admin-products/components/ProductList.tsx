'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { ADMIN_PRODUCTS } from '@/config/admin';
import {
  BulkActionBar,
  ConfirmDialog,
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
  DEFAULT_PRODUCT_SORT,
  PRODUCT_SORTS,
  PRODUCT_STATUSES,
  PRODUCT_TYPES,
  PRODUCTS_PAGE_SIZE,
  SEARCH_MAX_LENGTH,
  STATUS_PARAM,
  TYPE_PARAM,
} from '../admin-products.constants';
import {
  useArchiveProduct,
  useArchiveProducts,
  useDuplicateProduct,
} from '../hooks/useProductMutations';
import { useProducts } from '../hooks/useProducts';
import type { AdminProductListItem, ArchiveResult, ProductListQuery } from '../products.api';
import { InventoryDialog } from './InventoryDialog';
import { ProductTable } from './ProductTable';

const findIn = <T extends string>(values: readonly T[], value: string) =>
  values.find((item) => item === value);

/**
 * The products page: search, filters and pages in the URL; quick price and stock edits, copies
 * (opened once made) and archiving, one product or the ticked ones at once.
 */
export function ProductList() {
  const t = useTranslations('admin.products');
  const common = useTranslations('admin.form');
  const messages = useTranslations();
  const params = useTableParams({ sorts: PRODUCT_SORTS });
  const router = useRouter();
  const [editing, setEditing] = useState<AdminProductListItem | null>(null);
  const [archiving, setArchiving] = useState<AdminProductListItem | null>(null);
  const [duplicated, setDuplicated] = useState<AdminProductListItem | null>(null);
  const archive = useArchiveProduct();
  const archiveMany = useArchiveProducts();
  const [archivingMany, setArchivingMany] = useState(false);
  const [archived, setArchived] = useState<ArchiveResult[] | null>(null);
  const duplicate = useDuplicateProduct();

  const duplicateProduct = (product: AdminProductListItem) => {
    setDuplicated(product);
    duplicate.mutate(product.id, {
      onSuccess: (copy) => router.push(`${ADMIN_PRODUCTS}/${copy.id}`),
    });
  };

  const search = params.get(SEARCH_PARAM).trim().slice(0, SEARCH_MAX_LENGTH);
  const status = findIn(PRODUCT_STATUSES, params.get(STATUS_PARAM));
  const type = findIn(PRODUCT_TYPES, params.get(TYPE_PARAM));
  const query: ProductListQuery = {
    page: params.page,
    pageSize: PRODUCTS_PAGE_SIZE,
    sort: params.sort ?? DEFAULT_PRODUCT_SORT,
    ...(search && { q: search }),
    ...(status && { status }),
    ...(type && { type }),
  };
  const products = useProducts(query);
  const selection = useRowSelection(JSON.stringify(query));

  function archiveSelected() {
    archiveMany.mutate([...selection.selected], {
      onSuccess: (results) => {
        setArchived(results);
        setArchivingMany(false);
        selection.clear();
      },
    });
  }

  function closeArchiveMany() {
    archiveMany.reset();
    setArchivingMany(false);
  }

  const meta = products.data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          <Button asChild>
            <Link href={`${ADMIN_PRODUCTS}/new`}>
              <Plus aria-hidden />
              {t('new')}
            </Link>
          </Button>
        }
      />
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
        <SearchBox
          label={t('search')}
          defaultValue={search}
          onSearch={(q) => params.update({ [SEARCH_PARAM]: q })}
        />
        <FilterSelect
          id="product-status"
          label={t('filters.status')}
          value={status ?? ''}
          options={[
            { value: '', label: t('filters.allStatuses') },
            ...PRODUCT_STATUSES.map((value) => ({ value, label: t(`status.${value}`) })),
          ]}
          onChange={(value) => params.update({ [STATUS_PARAM]: value })}
        />
        <FilterSelect
          id="product-type"
          label={t('filters.type')}
          value={type ?? ''}
          options={[
            { value: '', label: t('filters.allTypes') },
            ...PRODUCT_TYPES.map((value) => ({ value, label: t(`type.${value}`) })),
          ]}
          onChange={(value) => params.update({ [TYPE_PARAM]: value })}
        />
      </div>
      {products.error ? (
        <FormAlert className="flex flex-wrap items-center justify-between gap-2">
          {messages(errorMessageKey(products.error))}
          <Button size="sm" variant="outline" onClick={() => void products.refetch()}>
            {common('retry')}
          </Button>
        </FormAlert>
      ) : null}
      {duplicate.error && duplicated ? (
        <FormAlert>
          {t('duplicateFailed', {
            name: duplicated.name.id,
            reason: messages(errorMessageKey(duplicate.error)),
          })}
        </FormAlert>
      ) : null}
      {archived ? (
        <FormAlert variant="success">
          {t('bulkArchive.done', {
            archived: archived.filter(({ result }) => result === 'archived').length,
          })}
          {archived.some(({ result }) => result !== 'archived')
            ? ` ${t('bulkArchive.skipped', {
                count: archived.filter(({ result }) => result !== 'archived').length,
              })}`
            : null}
        </FormAlert>
      ) : null}
      <BulkActionBar count={selection.selected.size} onClear={selection.clear}>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => {
            setArchived(null);
            setArchivingMany(true);
          }}
        >
          {t('bulkArchive.action')}
        </Button>
      </BulkActionBar>
      <ProductTable
        rows={products.data?.data}
        selection={{
          selected: selection.selected,
          onChange: selection.setSelected,
          rowLabel: (product) => t('table.select', { name: product.name.id }),
          canSelect: (product) => product.status !== 'archived',
        }}
        sort={query.sort ?? DEFAULT_PRODUCT_SORT}
        onSortChange={(sort) => params.update({ [SORT_PARAM]: sort })}
        onEditInventory={setEditing}
        onDuplicate={duplicateProduct}
        onArchive={setArchiving}
        duplicatingId={duplicate.isPending ? duplicated?.id : undefined}
      />
      {meta ? (
        <TablePagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          onPageChange={(page) => params.update({ [PAGE_PARAM]: String(page) })}
        />
      ) : null}
      {editing ? (
        <InventoryDialog
          productId={editing.id}
          name={editing.name.id}
          onClose={() => setEditing(null)}
        />
      ) : null}
      {archivingMany ? (
        <ConfirmDialog
          title={t('bulkArchive.title', { count: selection.selected.size })}
          description={t('bulkArchive.description')}
          confirmLabel={t('archiveDialog.confirm')}
          pendingLabel={t('archiveDialog.archiving')}
          isPending={archiveMany.isPending}
          error={archiveMany.error}
          onConfirm={archiveSelected}
          onClose={closeArchiveMany}
        />
      ) : null}
      {archiving ? (
        <ConfirmDialog
          title={t('archiveDialog.title')}
          description={t('archiveDialog.description', { name: archiving.name.id })}
          confirmLabel={t('archiveDialog.confirm')}
          pendingLabel={t('archiveDialog.archiving')}
          isPending={archive.isPending}
          error={archive.error}
          onConfirm={() => archive.mutate(archiving.id, { onSuccess: () => setArchiving(null) })}
          onClose={() => {
            archive.reset();
            setArchiving(null);
          }}
        />
      ) : null}
    </div>
  );
}
