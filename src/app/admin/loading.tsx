import { PageLoading } from '@/components/layout/PageLoading';

/** While the admin checks who is signed in, before its shell can show (the API may be waking). */
export default function AdminAccessLoading() {
  return <PageLoading />;
}
