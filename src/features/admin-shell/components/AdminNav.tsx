'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

import { ADMIN_NAV } from '../admin-shell.constants';
import { isCurrentSection } from '../nav';

type AdminNavProps = { className?: string };

/** The admin's sections; the one being viewed is highlighted and announced as the current page. */
export function AdminNav({ className }: AdminNavProps) {
  const t = useTranslations('admin.nav');
  const pathname = usePathname();

  return (
    <nav aria-label={t('label')} className={className}>
      <ul className="flex gap-1 md:flex-col">
        {ADMIN_NAV.map(({ href, labelKey, icon: Icon }) => {
          const isCurrent = isCurrentSection(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap outline-ring transition-colors duration-fast ease-brand hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2',
                  isCurrent ? 'bg-accent text-accent-foreground' : 'text-muted-foreground',
                )}
              >
                <Icon aria-hidden className="size-4" />
                {t(labelKey)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
