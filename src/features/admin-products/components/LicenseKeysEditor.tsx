'use client';

import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/form-alert';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FormSection } from '@/features/admin-shell';
import { errorMessageKey } from '@/lib/api/error-messages';

import { LICENSE_KEY_MAX_LENGTH, MAX_KEYS_PER_IMPORT } from '../admin-products.constants';
import { useImportLicenseKeys } from '../hooks/useDigitalMutations';
import { keyListProblem, parseKeys } from '../license-keys';
import type { KeyImport } from '../media.api';
import type { AdminProduct } from '../products.api';

type LicenseKeysEditorProps = { product: AdminProduct };

/** The pool of unused keys of a license-key product, and importing more (DIG-3). */
export function LicenseKeysEditor({ product }: LicenseKeysEditorProps) {
  const t = useTranslations('admin.products.keys');
  const messages = useTranslations();
  const importKeys = useImportLicenseKeys(product.id);
  const [text, setText] = useState('');
  const [problemShown, setProblemShown] = useState(false);
  const [result, setResult] = useState<KeyImport | null>(null);
  const id = useId();
  const keys = parseKeys(text);
  const problem = keyListProblem(keys);
  const pool = product.licenseKeys ?? { available: 0, low: true };
  const errorText =
    problemShown && problem
      ? t(`problems.${problem}`, { max: MAX_KEYS_PER_IMPORT, length: LICENSE_KEY_MAX_LENGTH })
      : null;

  function submit() {
    setResult(null);
    setProblemShown(true);
    if (problem) return;
    importKeys.mutate(keys, {
      onSuccess: (imported) => {
        setResult(imported);
        setText('');
        setProblemShown(false);
      },
    });
  }

  return (
    <FormSection title={t('title')} description={t('description')}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-2xl font-semibold">{pool.available}</span>
        <span className="text-sm text-muted-foreground">{t('available')}</span>
        {pool.low ? <Badge variant="warning">{t('low')}</Badge> : null}
      </div>
      <form
        aria-label={t('importLabel')}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex flex-col gap-2"
      >
        <Label htmlFor={`${id}-keys`}>{t('keys')}</Label>
        <Textarea
          id={`${id}-keys`}
          value={text}
          rows={6}
          spellCheck={false}
          className="font-mono"
          aria-invalid={errorText ? true : undefined}
          aria-describedby={`${id}-hint${errorText ? ` ${id}-error` : ''}`}
          onChange={(event) => setText(event.target.value)}
        />
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {t('hint', { count: keys.length, max: MAX_KEYS_PER_IMPORT })}
        </p>
        {errorText ? (
          <p id={`${id}-error`} className="text-sm text-destructive">
            {errorText}
          </p>
        ) : null}
        {importKeys.error ? (
          <FormAlert>{messages(errorMessageKey(importKeys.error))}</FormAlert>
        ) : null}
        <div className="flex items-center justify-end gap-3">
          <p role="status" className="text-sm text-muted-foreground">
            {result
              ? t('imported', {
                  added: result.added,
                  skipped: result.skipped,
                  available: result.available,
                })
              : null}
          </p>
          <Button type="submit" disabled={importKeys.isPending}>
            {importKeys.isPending ? t('importing') : t('import')}
          </Button>
        </div>
      </form>
    </FormSection>
  );
}
