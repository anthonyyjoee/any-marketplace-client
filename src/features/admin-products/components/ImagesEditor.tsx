'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { FormAlert } from '@/components/ui/form-alert';
import { ConfirmDialog, FormSection } from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';
import { cn } from '@/lib/utils';

import { MAX_IMAGES } from '../admin-products.constants';
import { useDeleteImage, useReorderImages } from '../hooks/useImageMutations';
import { movedImageIds } from '../image-files';
import type { AdminProductImage } from '../media.api';
import type { AdminProduct } from '../products.api';
import { ImageCard } from './ImageCard';
import { ImageUploadButton } from './ImageUploadButton';

type ImagesEditorProps = { product: AdminProduct };

/** A product's images: upload, drag (or the arrow buttons) to reorder, alt text, remove. */
export function ImagesEditor({ product }: ImagesEditorProps) {
  const t = useTranslations('admin.products.images');
  const messages = useTranslations();
  const reorder = useReorderImages(product.id);
  const remove = useDeleteImage(product.id);
  const [dragged, setDragged] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<AdminProductImage | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const { images } = product;

  function move(imageId: string, toIndex: number) {
    const ids = movedImageIds(
      images.map(({ id }) => id),
      imageId,
      toIndex,
    );
    if (!ids) return;
    setAnnouncement('');
    reorder.mutate(ids, {
      onSuccess: () => setAnnouncement(t('moved', { position: toIndex + 1 })),
    });
  }

  return (
    <FormSection
      title={t('title')}
      description={t('description', { max: MAX_IMAGES })}
      actions={<ImageUploadButton productId={product.id} imageCount={images.length} />}
    >
      {reorder.error ? <FormAlert>{messages(errorMessageKey(reorder.error))}</FormAlert> : null}
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {images.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('none')}</p>
      ) : (
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, index) => (
            <li
              key={image.id}
              draggable={!reorder.isPending}
              onDragStart={() => setDragged(image.id)}
              onDragEnd={() => setDragged(null)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                if (dragged) move(dragged, index);
                setDragged(null);
              }}
              className={cn(dragged === image.id && 'opacity-50')}
            >
              <ImageCard
                productId={product.id}
                productName={product.name.id}
                options={product.options}
                image={image}
                position={index + 1}
                total={images.length}
                isMoving={reorder.isPending}
                onMove={(toIndex) => move(image.id, toIndex)}
                onDelete={() => setDeleting(image)}
              />
            </li>
          ))}
        </ol>
      )}
      {deleting ? (
        <ConfirmDialog
          title={t('deleteDialog.title')}
          description={t('deleteDialog.description')}
          confirmLabel={t('deleteDialog.confirm')}
          pendingLabel={t('deleteDialog.deleting')}
          isPending={remove.isPending}
          error={remove.error}
          onConfirm={() => remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
          onClose={() => {
            remove.reset();
            setDeleting(null);
          }}
        />
      ) : null}
    </FormSection>
  );
}
