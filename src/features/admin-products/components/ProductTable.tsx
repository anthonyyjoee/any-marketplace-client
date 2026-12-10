'use client';

import { Archive, Coins, Copy } from 'lucide-react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { ADMIN_PRODUCTS } from '@/config/admin';
import { DataTable } from '@/features/admin-shell';
import type { DataTableColumn, RowSelection } from '@/features/admin-shell';
import { formatDate, formatRupiah } from '@/lib/format';

import { hasPriceRange } from '../product-display';
import type { AdminProductListItem } from '../products.api';
import { ProductStatusBadge } from './ProductStatusBadge';
import { ProductThumbnail } from './ProductThumbnail';

type ProductTableProps = {
  /** Undefined while the first page loads. */
  rows: readonly AdminProductListItem[] | undefined;
  sort: string;
  onSortChange: (sort: string) => void;
  onEditInventory: (product: AdminProductListItem) => void;
  onDuplicate: (product: AdminProductListItem) => void;
  onArchive: (product: AdminProductListItem) => void;
  /** The product being copied, whose copy button waits. */
  duplicatingId?: string | undefined;
  selection?: RowSelection<AdminProductListItem>;
};

/** One page of products: what they are, their price and stock, and what can be done to each. */
export function ProductTable({
  rows,
  sort,
  onSortChange,
  onEditInventory,
  onDuplicate,
  onArchive,
  duplicatingId,
  selection,
}: ProductTableProps) {
  const t = useTranslations('admin.products');
  const locale = useLocale();

  const columns: DataTableColumn<AdminProductListItem>[] = [
    {
      key: 'product',
      header: t('table.product'),
      sorts: ['name:asc'],
      cell: (product) => (
        <div className="flex items-center gap-3">
          <ProductThumbnail url={product.imageUrl} />
          <div className="flex flex-col gap-1">
            <Link
              href={`${ADMIN_PRODUCTS}/${product.id}`}
              lang="id"
              className="rounded-sm font-medium outline-ring hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {product.name.id}
            </Link>
            <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <ProductStatusBadge status={product.status} />
              {t(`type.${product.type}`)}
              {product.variantCount > 1 ? (
                <span>{t('table.variants', { count: product.variantCount })}</span>
              ) : null}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'price',
      header: t('table.price'),
      align: 'end',
      cell: (product) =>
        hasPriceRange(product)
          ? t('table.priceRange', {
              min: formatRupiah(product.priceMin),
              max: formatRupiah(product.priceMax),
            })
          : formatRupiah(product.priceMin),
    },
    {
      key: 'stock',
      header: t('table.stock'),
      align: 'end',
      cell: (product) =>
        product.type === 'physical' ? (
          product.totalStock
        ) : (
          <span className="text-muted-foreground">{t('table.notTracked')}</span>
        ),
    },
    {
      key: 'updated',
      header: t('table.updated'),
      sorts: ['updatedAt:desc'],
      cell: (product) => (
        <span className="whitespace-nowrap">{formatDate(product.updatedAt, locale)}</span>
      ),
    },
    {
      key: 'actions',
      header: t('table.actions'),
      align: 'end',
      cell: (product) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('actions.inventory', { name: product.name.id })}
            onClick={() => onEditInventory(product)}
          >
            <Coins aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('actions.duplicate', { name: product.name.id })}
            disabled={duplicatingId === product.id}
            onClick={() => onDuplicate(product)}
          >
            <Copy aria-hidden />
          </Button>
          {product.status === 'archived' ? null : (
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('actions.archive', { name: product.name.id })}
              onClick={() => onArchive(product)}
            >
              <Archive aria-hidden />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      caption={t('table.caption')}
      columns={columns}
      rows={rows}
      rowKey={(product) => product.id}
      sort={sort}
      onSortChange={onSortChange}
      emptyMessage={t('table.empty')}
      selection={selection}
    />
  );
}
