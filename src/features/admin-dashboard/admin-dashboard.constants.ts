import type { RevenuePeriod } from './dashboard.api';

/** The revenue cards, in order. */
export const REVENUE_PERIODS = [
  'today',
  'last7Days',
  'last30Days',
] as const satisfies readonly RevenuePeriod[];

/** TanStack Query keys. */
export const dashboardKeys = { stats: ['admin', 'dashboard', 'stats'] as const };
