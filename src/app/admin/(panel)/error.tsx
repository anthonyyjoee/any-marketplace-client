'use client';

import { PageError } from '@/components/layout/PageError';

/** An admin page that failed to render, shown inside the admin shell. */
export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
  return <PageError retry={retry} area="admin" />;
}
