'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FormAlert } from '@/components/ui/form-alert';
import { errorMessageKey } from '@/lib/api/error-messages';

import type { AdminCategory } from '../categories.api';
import { useDeleteCategory } from '../hooks/useCategoryMutations';

type DeleteCategoryDialogProps = { category: AdminCategory; onClose: () => void };

/**
 * Asks before deleting a category. One that still has products or subcategories can't be deleted
 * (the API refuses with CATEGORY_IN_USE), so the dialog says what to move first instead.
 */
export function DeleteCategoryDialog({ category, onClose }: DeleteCategoryDialogProps) {
  const t = useTranslations('admin.categories.delete');
  const common = useTranslations('admin.form');
  const messages = useTranslations();
  const remove = useDeleteCategory();
  const { productCount, childCount } = category;
  const isInUse = productCount > 0 || childCount > 0;

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent closeLabel={common('close')}>
        <DialogHeader>
          <DialogTitle>{t('title', { name: category.name.id })}</DialogTitle>
          <DialogDescription>
            {isInUse
              ? t('inUse', { products: productCount, subcategories: childCount })
              : t('description')}
          </DialogDescription>
        </DialogHeader>
        {remove.error ? <FormAlert>{messages(errorMessageKey(remove.error))}</FormAlert> : null}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{isInUse ? common('close') : common('cancel')}</Button>
          </DialogClose>
          {isInUse ? null : (
            <Button
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => remove.mutate(category.id, { onSuccess: onClose })}
            >
              {remove.isPending ? t('deleting') : t('confirm')}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
