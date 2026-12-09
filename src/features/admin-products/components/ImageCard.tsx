'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { LocalizedField, optionalText, useFormErrors } from '@/features/admin-shell';

import { ALT_TEXT_MAX_LENGTH } from '../admin-products.constants';
import { useUpdateImageAlt } from '../hooks/useImageMutations';
import type { AdminProductImage } from '../media.api';
import type { AdminProduct } from '../products.api';
import { ImageOptionSelect } from './ImageOptionSelect';

const altSchema = z.object({
  alt: z.object({ id: optionalText(ALT_TEXT_MAX_LENGTH), en: optionalText(ALT_TEXT_MAX_LENGTH) }),
});
type AltValues = z.input<typeof altSchema>;

type ImageCardProps = {
  productId: string;
  productName: string;
  /** The product's options, to show the image for one of their values. */
  options: AdminProduct['options'];
  image: AdminProductImage;
  position: number;
  total: number;
  isMoving: boolean;
  onMove: (toIndex: number) => void;
  onDelete: () => void;
};

/**
 * One product image: where it is in the order, its alt text, the option value it shows, and
 * moving or removing it.
 */
export function ImageCard({
  productId,
  productName,
  options,
  image,
  position,
  total,
  isMoving,
  onMove,
  onDelete,
}: ImageCardProps) {
  const t = useTranslations('admin.products.images');
  const save = useUpdateImageAlt(productId);
  const [isSaved, setIsSaved] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ resolver: zodResolver(altSchema), defaultValues: { alt: { ...image.alt } } });
  const { formError, clearFormError, showApiError, fieldError } = useFormErrors<AltValues>(
    setError,
    ['alt.id', 'alt.en'],
  );
  const index = position - 1;

  const submit = handleSubmit(async ({ alt }) => {
    clearFormError();
    setIsSaved(false);
    try {
      const saved = await save.mutateAsync({ imageId: image.id, alt });
      reset({ alt: { ...(saved.images.find(({ id }) => id === image.id)?.alt ?? alt) } });
      setIsSaved(true);
    } catch (error) {
      showApiError(error);
    }
  });

  return (
    <div className="flex h-full flex-col gap-3 rounded-lg border border-border p-3">
      <div className="relative">
        <Image
          src={image.url}
          alt={image.alt.id || productName}
          width={320}
          height={320}
          sizes="(min-width: 1024px) 20vw, 50vw"
          className="aspect-square w-full rounded-md object-cover"
        />
        {position === 1 ? <Badge className="absolute top-2 left-2">{t('main')}</Badge> : null}
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">{t('position', { position, total })}</span>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('moveEarlier', { position })}
            disabled={isMoving || position === 1}
            onClick={() => onMove(index - 1)}
          >
            <ArrowLeft aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('moveLater', { position })}
            disabled={isMoving || position === total}
            onClick={() => onMove(index + 1)}
          >
            <ArrowRight aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('delete', { position })}
            onClick={onDelete}
          >
            <Trash2 aria-hidden />
          </Button>
        </div>
      </div>
      {options.length > 0 ? (
        <ImageOptionSelect
          productId={productId}
          image={image}
          position={position}
          options={options}
        />
      ) : null}
      <form
        aria-label={t('altFormLabel', { position })}
        noValidate
        onSubmit={(event) => void submit(event)}
        className="flex flex-col gap-2"
      >
        {formError ? <FormAlert>{formError}</FormAlert> : null}
        <LocalizedField
          id={`image-${image.id}-alt`}
          label={t('alt')}
          hint={t('altHint')}
          inputs={{ id: register('alt.id'), en: register('alt.en') }}
          errors={{
            id: fieldError(errors.alt?.id, ALT_TEXT_MAX_LENGTH),
            en: fieldError(errors.alt?.en, ALT_TEXT_MAX_LENGTH),
          }}
        />
        <div className="flex items-center justify-end gap-3">
          <p role="status" className="text-sm text-muted-foreground">
            {isSaved ? t('saved') : null}
          </p>
          <Button type="submit" size="sm" variant="outline" disabled={isSubmitting || !isDirty}>
            {isSubmitting ? t('saving') : t('saveAlt')}
          </Button>
        </div>
      </form>
    </div>
  );
}
