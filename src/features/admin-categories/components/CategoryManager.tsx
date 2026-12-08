'use client';

import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { PageHeader } from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';

import type { AdminCategory } from '../categories.api';
import { movedOrder, toCategoryRows } from '../category-tree';
import { useCategories } from '../hooks/useCategories';
import { useReorderCategories } from '../hooks/useCategoryMutations';
import { CategoryFormDialog } from './CategoryFormDialog';
import { CategoryTable } from './CategoryTable';
import { DeleteCategoryDialog } from './DeleteCategoryDialog';

type OpenDialog =
  { kind: 'form'; category?: AdminCategory } | { kind: 'delete'; category: AdminCategory } | null;

/** The categories page: the list, and dialogs to add, edit, delete and reorder (ADM-3). */
export function CategoryManager() {
  const t = useTranslations('admin.categories');
  const common = useTranslations('admin.form');
  const messages = useTranslations();
  const categories = useCategories();
  const reorder = useReorderCategories();
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [announcement, setAnnouncement] = useState('');
  const list = categories.data;
  const close = () => setDialog(null);

  function move(category: AdminCategory, offset: -1 | 1) {
    if (!list) return;
    const ids = movedOrder(list, category, offset);
    if (!ids) return;
    setAnnouncement('');
    reorder.mutate(
      { parentId: category.parentId, ids },
      {
        onSuccess: () =>
          setAnnouncement(
            t('moved', { name: category.name.id, position: ids.indexOf(category.id) + 1 }),
          ),
      },
    );
  }

  const loadError = list ? null : categories.error;
  const actionError = reorder.error;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          <Button onClick={() => setDialog({ kind: 'form' })} disabled={!list}>
            <Plus aria-hidden />
            {t('new')}
          </Button>
        }
      />
      {loadError ? (
        <FormAlert className="flex flex-wrap items-center justify-between gap-2">
          {messages(errorMessageKey(loadError))}
          <Button size="sm" variant="outline" onClick={() => void categories.refetch()}>
            {common('retry')}
          </Button>
        </FormAlert>
      ) : null}
      {actionError ? <FormAlert>{messages(errorMessageKey(actionError))}</FormAlert> : null}
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <CategoryTable
        rows={list && toCategoryRows(list)}
        isMoving={reorder.isPending}
        onMove={move}
        onEdit={(category) => setDialog({ kind: 'form', category })}
        onDelete={(category) => setDialog({ kind: 'delete', category })}
      />
      {dialog?.kind === 'form' && list ? (
        <CategoryFormDialog category={dialog.category} categories={list} onClose={close} />
      ) : null}
      {dialog?.kind === 'delete' ? (
        <DeleteCategoryDialog category={dialog.category} onClose={close} />
      ) : null}
    </div>
  );
}
