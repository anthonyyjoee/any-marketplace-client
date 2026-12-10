import { useLocale, useTranslations } from 'next-intl';

import { routing } from '@/i18n/routing';
import { cn } from '@/lib/utils';

import { setAdminLocale } from '../language.actions';

/**
 * The admin's language. A form, not links: admin URLs carry no language, so the choice is kept in
 * a cookie. It works without JavaScript too. Product texts stay bilingual either way.
 */
export function AdminLanguageSwitcher() {
  const t = useTranslations('languageSwitcher');
  const current = useLocale();

  return (
    <form action={setAdminLocale} aria-label={t('label')} className="flex items-center gap-1">
      {routing.locales.map((locale) => {
        const isCurrent = locale === current;
        return (
          <button
            key={locale}
            type="submit"
            name="locale"
            value={locale}
            lang={locale}
            aria-pressed={isCurrent}
            className={cn(
              'rounded-md px-2 py-1 text-sm font-medium uppercase transition-colors duration-fast',
              isCurrent
                ? 'bg-secondary text-secondary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {locale}
            {/* The visible code starts the name, as WCAG 2.5.3 asks, then the full one. */}{' '}
            <span className="sr-only">{t(locale)}</span>
          </button>
        );
      })}
    </form>
  );
}
