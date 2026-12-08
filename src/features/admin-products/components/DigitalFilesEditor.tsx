'use client';

import { FileText, Trash2, Upload } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { ADMIN_LOCALE } from '@/config/admin';
import { ConfirmDialog, FormSection } from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';
import { formatDate, formatFileSize } from '@/lib/format';

import {
  FILENAME_MAX_LENGTH,
  MAX_DIGITAL_FILE_BYTES,
  MAX_DIGITAL_FILE_MB,
  MAX_DIGITAL_FILES,
} from '../admin-products.constants';
import { useAddDigitalFile, useDeleteDigitalFile } from '../hooks/useDigitalMutations';
import type { AdminProduct } from '../products.api';

type DigitalFile = AdminProduct['digitalFiles'][number];
type DigitalFilesEditorProps = { product: AdminProduct };

/** The files buyers of a downloadable product get; stored privately, sent via signed links. */
export function DigitalFilesEditor({ product }: DigitalFilesEditorProps) {
  const t = useTranslations('admin.products.files');
  const messages = useTranslations();
  const add = useAddDigitalFile(product.id);
  const remove = useDeleteDigitalFile(product.id);
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<DigitalFile | null>(null);
  const files = product.digitalFiles;
  const isFull = files.length >= MAX_DIGITAL_FILES;

  async function upload(file: File | undefined) {
    if (input.current) input.current.value = '';
    if (!file) return;
    setProblem(null);
    if (file.size > MAX_DIGITAL_FILE_BYTES) {
      setProblem(t('tooBig', { name: file.name, max: MAX_DIGITAL_FILE_MB }));
      return;
    }
    if (file.name.length > FILENAME_MAX_LENGTH) {
      setProblem(t('nameTooLong', { max: FILENAME_MAX_LENGTH }));
      return;
    }
    try {
      await add.mutateAsync(file);
    } catch (error) {
      setProblem(t('failed', { name: file.name, reason: messages(errorMessageKey(error)) }));
    }
  }

  return (
    <FormSection
      title={t('title')}
      description={t('description', { max: MAX_DIGITAL_FILES, size: MAX_DIGITAL_FILE_MB })}
      actions={
        <>
          <input
            ref={input}
            type="file"
            hidden
            aria-label={t('upload')}
            onChange={(event) => void upload(event.target.files?.[0])}
          />
          <Button
            type="button"
            variant="outline"
            disabled={isFull || add.isPending}
            onClick={() => input.current?.click()}
          >
            <Upload aria-hidden />
            {add.isPending ? t('uploading') : t('upload')}
          </Button>
        </>
      }
    >
      {problem ? <FormAlert>{problem}</FormAlert> : null}
      {files.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('none')}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
          {files.map((file) => (
            <li key={file.id} className="flex items-center gap-3 p-3">
              <FileText aria-hidden className="size-5 shrink-0 text-muted-foreground" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{file.filename}</span>
                <span className="text-xs text-muted-foreground">
                  {t('details', {
                    size: formatFileSize(file.sizeBytes, ADMIN_LOCALE),
                    date: formatDate(file.createdAt, ADMIN_LOCALE, { time: false }),
                  })}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t('delete', { name: file.filename })}
                onClick={() => setDeleting(file)}
              >
                <Trash2 aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {isFull ? (
        <p className="text-sm text-muted-foreground">{t('full', { max: MAX_DIGITAL_FILES })}</p>
      ) : null}
      {deleting ? (
        <ConfirmDialog
          title={t('deleteDialog.title', { name: deleting.filename })}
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
