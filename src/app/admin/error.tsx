'use client';

import { PageError } from '@/components/layout/PageError';

/** The admin's sign-in check failed, e.g. while the API is down. */
export default function AdminAccessError({ retry }: { error: unknown; retry: () => void }) {
  return <PageError retry={retry} area="admin" />;
}
