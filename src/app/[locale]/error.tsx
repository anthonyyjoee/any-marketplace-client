'use client';

import { PageError } from '@/components/layout/PageError';

/** A store layout that failed to render; pages fail inside it, in (store)/error.tsx. */
export default function LocaleError({ error, retry }: { error: unknown; retry: () => void }) {
  return <PageError error={error} retry={retry} />;
}
