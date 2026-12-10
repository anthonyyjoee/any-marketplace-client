import { unwrap } from '@/lib/api/api-error';
import { browserApi } from '@/lib/api/browser';
import type { components } from '@/types/api';

export type DashboardStats = components['schemas']['DashboardStats'];
export type RevenuePeriod = keyof DashboardStats['revenue'];
export type LowStockItem = DashboardStats['lowStock']['items'][number];

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const { data } = await unwrap(browserApi.GET('/api/v1/admin/stats'));
  return data;
}
