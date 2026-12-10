import {
  FileText,
  FolderTree,
  History,
  LayoutDashboard,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import {
  ADMIN_AUDIT_LOGS,
  ADMIN_CATEGORIES,
  ADMIN_CONTENT,
  ADMIN_CUSTOMERS,
  ADMIN_HOME,
  ADMIN_ORDERS,
  ADMIN_PRODUCTS,
  ADMIN_SECURITY,
  ADMIN_SHIPPING_SETTINGS,
  ADMIN_STORE_SETTINGS,
} from '@/config/admin';

export type AdminNavItem = {
  href: string;
  /** Its label's key under `admin.nav`. */
  labelKey:
    | 'home'
    | 'orders'
    | 'customers'
    | 'products'
    | 'categories'
    | 'content'
    | 'store'
    | 'shipping'
    | 'security'
    | 'audit';
  icon: LucideIcon;
};

/** The sidebar's sections, in order. Each admin feature adds its page here when it lands. */
export const ADMIN_NAV: readonly AdminNavItem[] = [
  { href: ADMIN_HOME, labelKey: 'home', icon: LayoutDashboard },
  { href: ADMIN_ORDERS, labelKey: 'orders', icon: ShoppingBag },
  { href: ADMIN_CUSTOMERS, labelKey: 'customers', icon: Users },
  { href: ADMIN_PRODUCTS, labelKey: 'products', icon: Package },
  { href: ADMIN_CATEGORIES, labelKey: 'categories', icon: FolderTree },
  { href: ADMIN_CONTENT, labelKey: 'content', icon: FileText },
  { href: ADMIN_STORE_SETTINGS, labelKey: 'store', icon: Store },
  { href: ADMIN_SHIPPING_SETTINGS, labelKey: 'shipping', icon: Truck },
  { href: ADMIN_SECURITY, labelKey: 'security', icon: ShieldCheck },
  { href: ADMIN_AUDIT_LOGS, labelKey: 'audit', icon: History },
];

/** One admin edits the data, so a list fetched half a minute ago is still fresh. */
export const ADMIN_STALE_TIME_MS = 30_000;

/** Network failures and server errors are retried this many times; a 4xx never is. */
export const ADMIN_QUERY_RETRIES = 2;

/** How long the search waits after the last keystroke before asking the API. */
export const SEARCH_DEBOUNCE_MS = 300;
