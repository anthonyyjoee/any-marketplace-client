import { PageLoading } from '@/components/layout/PageLoading';

/** Between store pages, while the next one renders (its data may come from a waking API). */
export default function StoreLoading() {
  return <PageLoading />;
}
