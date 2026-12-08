import { FolderTree, LayoutDashboard } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { ADMIN_CATEGORIES, ADMIN_HOME } from '@/config/admin';

export type AdminNavItem = {
  href: string;
  /** Its label's key under `admin.nav`. */
  labelKey: 'home' | 'categories';
  icon: LucideIcon;
};

/** The sidebar's sections, in order. Each admin feature adds its page here when it lands. */
export const ADMIN_NAV: readonly AdminNavItem[] = [
  { href: ADMIN_HOME, labelKey: 'home', icon: LayoutDashboard },
  { href: ADMIN_CATEGORIES, labelKey: 'categories', icon: FolderTree },
];

/** One admin edits the data, so a list fetched half a minute ago is still fresh. */
export const ADMIN_STALE_TIME_MS = 30_000;

/** Network failures and server errors are retried this many times; a 4xx never is. */
export const ADMIN_QUERY_RETRIES = 2;

/** How long the search waits after the last keystroke before asking the API. */
export const SEARCH_DEBOUNCE_MS = 300;
