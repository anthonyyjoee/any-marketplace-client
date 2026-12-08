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

import { useProduct } from '../hooks/useProducts';
import { VariantInventoryForm } from './VariantInventoryForm';

type InventoryDialogProps = { productId: string; name: string; onClose: () => void };

/** Price and stock of every variant of one product, each saved on its own (ADM-2). */
export function InventoryDialog({ productId, name, onClose }: InventoryDialogProps) {
  const t = useTranslations('admin.products.inventory');
  const common = useTranslations('admin.form');
  const messages = useTranslations();
  const { data: product, error } = useProduct(productId);

  let body;
  if (product) {
    body = product.variants.map((variant) => (
      <VariantInventoryForm key={variant.id} product={product} variant={variant} />
    ));
  } else if (error) {
    body = <FormAlert>{messages(errorMessageKey(error))}</FormAlert>;
  } else {
    body = <p className="text-sm text-muted-foreground">{t('loading')}</p>;
  }

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent closeLabel={common('close')} className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description', { name })}</DialogDescription>
        </DialogHeader>
        <div className="flex max-h-96 flex-col gap-3 overflow-y-auto">{body}</div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{common('close')}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
