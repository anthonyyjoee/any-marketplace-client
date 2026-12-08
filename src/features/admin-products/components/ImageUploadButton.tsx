'use client';

import { Upload } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { errorMessageKey } from '@/lib/api/error-messages';

import { IMAGE_TYPES, MAX_IMAGE_MB, MAX_IMAGES } from '../admin-products.constants';
import { useAddImage } from '../hooks/useImageMutations';
import { imageProblem } from '../image-files';

type ImageUploadButtonProps = { productId: string; imageCount: number };

type Progress = { done: number; total: number };

/** Uploads the chosen images one after another, adding each to the end of the product's images. */
export function ImageUploadButton({ productId, imageCount }: ImageUploadButtonProps) {
  const t = useTranslations('admin.products.images');
  const messages = useTranslations();
  const add = useAddImage(productId);
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const room = MAX_IMAGES - imageCount;

  async function upload(files: File[]) {
    const accepted = files.slice(0, room);
    const found = files.length > room ? [t('tooMany', { max: MAX_IMAGES })] : [];
    setProblems([]);
    for (const [index, file] of accepted.entries()) {
      setProgress({ done: index + 1, total: accepted.length });
      const problem = imageProblem(file);
      if (problem) {
        found.push(t(`problems.${problem}`, { name: file.name, max: MAX_IMAGE_MB }));
        continue;
      }
      try {
        await add.mutateAsync(file);
      } catch (error) {
        found.push(t('failed', { name: file.name, reason: messages(errorMessageKey(error)) }));
      }
    }
    setProgress(null);
    setProblems(found);
    if (input.current) input.current.value = '';
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <input
        ref={input}
        type="file"
        accept={IMAGE_TYPES.join(',')}
        multiple
        hidden
        aria-label={t('upload')}
        onChange={(event) => void upload([...(event.target.files ?? [])])}
      />
      <Button
        type="button"
        variant="outline"
        disabled={room <= 0 || progress !== null}
        onClick={() => input.current?.click()}
      >
        <Upload aria-hidden />
        {t('upload')}
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        {progress ? t('uploading', progress) : null}
        {room <= 0 && !progress ? t('full', { max: MAX_IMAGES }) : null}
      </p>
      {problems.length > 0 ? (
        <FormAlert>
          {problems.map((problem) => (
            <span key={problem} className="block">
              {problem}
            </span>
          ))}
        </FormAlert>
      ) : null}
    </div>
  );
}
