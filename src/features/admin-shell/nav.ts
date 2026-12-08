import { ADMIN_HOME } from '@/config/admin';

/**
 * Whether a sidebar link is the section being viewed: the home link only on the home page, any
 * other on its own page and the pages under it.
 */
export function isCurrentSection(pathname: string, href: string): boolean {
  if (href === ADMIN_HOME) return pathname === ADMIN_HOME;
  return pathname === href || pathname.startsWith(`${href}/`);
}
