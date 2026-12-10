'use client';

import { PageError } from '@/components/layout/PageError';

/** The admin's sign-in check failed, e.g. while the API is down. */
export default function AdminAccessError({ error, retry }: { error: unknown; retry: () => void }) {
  return <PageError error={error} retry={retry} area="admin" />;
}
