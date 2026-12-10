'use client';

import { PageError } from '@/components/layout/PageError';

/** A store page that failed to render, e.g. while the API is down. */
export default function StoreError({ error, retry }: { error: unknown; retry: () => void }) {
  return <PageError error={error} retry={retry} />;
}
