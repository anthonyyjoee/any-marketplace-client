'use client';

import { ImageOff, Trash2, Upload } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { errorMessageKey } from '@/lib/api/error-messages';

import { IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_IMAGE_MB } from '../admin-content.constants';
import type { ContentFormValues } from '../content-form';
import { uploadContentImage } from '../content.api';

/** The hero's image, shared by both languages: upload one, or remove it. */
export function HeroImageField() {
  const t = useTranslations('admin.content.hero.image');
  const messages = useTranslations();
  const { control, setValue } = useFormContext<ContentFormValues>();
  const url = useWatch({ control, name: 'hero.imageUrl' });
  const input = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function upload(file: File | undefined) {
    if (!file) return;
    setProblem(null);
    if (file.size > MAX_IMAGE_BYTES) {
      setProblem(t('tooBig', { max: MAX_IMAGE_MB }));
      return;
    }
    setIsUploading(true);
    try {
      const image = await uploadContentImage(file);
      setValue('hero.imageUrl', image.url, { shouldDirty: true });
    } catch (error) {
      setProblem(messages(errorMessageKey(error)));
    } finally {
      setIsUploading(false);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{t('label')}</span>
      <div className="flex flex-wrap items-center gap-4">
        {url ? (
          <Image
            src={url}
            alt=""
            width={160}
            height={90}
            sizes="160px"
            className="h-24 w-40 rounded-md object-cover"
          />
        ) : (
          <span className="flex h-24 w-40 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <ImageOff aria-hidden className="size-5" />
            <span className="sr-only">{t('none')}</span>
          </span>
        )}
        <input
          ref={input}
          type="file"
          accept={IMAGE_TYPES.join(',')}
          hidden
          aria-label={t('upload')}
          onChange={(event) => void upload(event.target.files?.[0])}
        />
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUploading}
            onClick={() => input.current?.click()}
          >
            <Upload aria-hidden />
            {isUploading ? t('uploading') : url ? t('replace') : t('upload')}
          </Button>
          {url ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setValue('hero.imageUrl', '', { shouldDirty: true })}
            >
              <Trash2 aria-hidden />
              {t('remove')}
            </Button>
          ) : null}
        </div>
      </div>
      {problem ? <FormAlert>{problem}</FormAlert> : null}
    </div>
  );
}
