'use client';

import { useParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';

import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { cn } from '@/lib/utils';

/**
 * Links to the current page in each language. Plain links (not a select) so the switch works
 * without JavaScript and crawlers can follow it. next-intl swaps the localized path segments;
 * pages whose slugs differ by language provide them through their params.
 */
export function LanguageSwitcher() {
  const t = useTranslations('languageSwitcher');
  const currentLocale = useLocale();
  const pathname = usePathname();
  const params = useParams();

  return (
    <nav aria-label={t('label')}>
      <ul className="flex items-center gap-1">
        {routing.locales.map((locale) => {
          const isCurrent = locale === currentLocale;
          return (
            <li key={locale}>
              <Link
                // Typed routes can't know the current route's params; they come from the URL.
                href={{ pathname, params } as never}
                locale={locale}
                hrefLang={locale}
                lang={locale}
                aria-current={isCurrent ? 'true' : undefined}
                className={cn(
                  // One line even in a crowded header: the space before the hidden name could wrap.
                  'inline-block rounded-md px-2 py-1 text-sm font-medium whitespace-nowrap uppercase transition-colors duration-fast',
                  isCurrent
                    ? 'bg-secondary text-secondary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {locale}
                {/* The visible code starts the name, as WCAG 2.5.3 asks, then the full one. */}{' '}
                <span className="sr-only">{t(locale)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
