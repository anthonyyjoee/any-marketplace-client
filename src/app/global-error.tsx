'use client';

import { useEffect } from 'react';

import { RootDocument } from '@/components/layout/RootDocument';
import { routing } from '@/i18n/routing';
import { reportError } from '@/lib/monitoring';

/**
 * The last resort, when a root layout itself fails: it replaces the whole document, outside any
 * locale, so it speaks both languages.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    reportError(error);
  }, [error]);
  return (
    <RootDocument lang={routing.defaultLocale}>
      <main className="mx-auto flex min-h-screen max-w-xl flex-col items-start justify-center gap-4 px-4">
        {/* eslint-disable i18next/no-literal-string -- no translations load when the root fails */}
        <h1 className="font-heading text-2xl font-semibold">
          Terjadi kesalahan · Something went wrong
        </h1>
        <button
          type="button"
          onClick={retry}
          className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
        >
          Coba lagi · Try again
        </button>
        {/* eslint-enable i18next/no-literal-string */}
      </main>
    </RootDocument>
  );
}
