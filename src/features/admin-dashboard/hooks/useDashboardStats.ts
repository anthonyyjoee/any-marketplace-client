'use client';

import { useQuery } from '@tanstack/react-query';

import { dashboardKeys } from '../admin-dashboard.constants';
import { fetchDashboardStats } from '../dashboard.api';

/** Revenue, orders by status and low stock for the overview. */
export function useDashboardStats() {
  return useQuery({ queryKey: dashboardKeys.stats, queryFn: fetchDashboardStats });
}
