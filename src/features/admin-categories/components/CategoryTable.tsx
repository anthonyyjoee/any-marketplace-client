'use client';

import { ArrowDown, ArrowUp, CornerDownRight, Pencil, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { DataTable } from '@/features/admin-shell';
import type { DataTableColumn } from '@/features/admin-shell';

import type { AdminCategory } from '../categories.api';
import type { CategoryRow } from '../category-tree';

type CategoryTableProps = {
  /** Undefined while the list loads. */
  rows: readonly CategoryRow[] | undefined;
  /** True while a move is saved, so a second press can't race it. */
  isMoving: boolean;
  onMove: (category: AdminCategory, offset: -1 | 1) => void;
  onEdit: (category: AdminCategory) => void;
  onDelete: (category: AdminCategory) => void;
};

/** Categories in store order, with their counts and the actions on each one. */
export function CategoryTable({ rows, isMoving, onMove, onEdit, onDelete }: CategoryTableProps) {
  const t = useTranslations('admin.categories');

  const columns: DataTableColumn<CategoryRow>[] = [
    {
      key: 'name',
      header: t('table.name'),
      cell: ({ category, parentName }) => (
        <div className={parentName ? 'flex gap-2 ps-4' : 'flex gap-2'}>
          {parentName ? (
            <CornerDownRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          ) : null}
          <div className="flex flex-col">
            <span className="font-medium" lang="id">
              {category.name.id}
            </span>
            <span className="text-xs text-muted-foreground" lang="en">
              {category.name.en}
            </span>
            {parentName ? (
              <span className="sr-only">{t('table.subcategoryOf', { parent: parentName })}</span>
            ) : null}
          </div>
        </div>
      ),
    },
    {
      key: 'slug',
      header: t('table.slug'),
      cell: ({ category }) => (
        <div className="flex flex-col font-mono text-xs">
          <span lang="id">{category.slug.id}</span>
          <span className="text-muted-foreground" lang="en">
            {category.slug.en}
          </span>
        </div>
      ),
    },
    {
      key: 'products',
      header: t('table.products'),
      align: 'end',
      cell: ({ category }) => category.productCount,
    },
    {
      key: 'subcategories',
      header: t('table.subcategories'),
      align: 'end',
      cell: ({ category }) => category.childCount,
    },
    {
      key: 'order',
      header: t('table.order'),
      cell: ({ category, canMoveUp, canMoveDown }) => (
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('actions.moveUp', { name: category.name.id })}
            disabled={!canMoveUp || isMoving}
            onClick={() => onMove(category, -1)}
          >
            <ArrowUp aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('actions.moveDown', { name: category.name.id })}
            disabled={!canMoveDown || isMoving}
            onClick={() => onMove(category, 1)}
          >
            <ArrowDown aria-hidden />
          </Button>
        </div>
      ),
    },
    {
      key: 'actions',
      header: t('table.actions'),
      align: 'end',
      cell: ({ category }) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('actions.edit', { name: category.name.id })}
            onClick={() => onEdit(category)}
          >
            <Pencil aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('actions.delete', { name: category.name.id })}
            onClick={() => onDelete(category)}
          >
            <Trash2 aria-hidden />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      caption={t('table.caption')}
      columns={columns}
      rows={rows}
      rowKey={({ category }) => category.id}
      emptyMessage={t('table.empty')}
    />
  );
}
