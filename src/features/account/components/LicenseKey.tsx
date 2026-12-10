'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';

import { COPIED_MS } from '../account.constants';

/** A license key, with a button that copies it. */
export function LicenseKey({ value }: { value: string }) {
  const t = useTranslations('account.library');
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);

  async function handleCopy() {
    await navigator.clipboard.writeText(value);
    setIsCopied(true);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <code className="rounded-md bg-muted px-2 py-1 font-mono text-sm break-all">{value}</code>
      <Button variant="outline" size="sm" onClick={() => void handleCopy()}>
        {isCopied ? t('copied') : t('copy')}
      </Button>
    </div>
  );
}
