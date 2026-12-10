import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Link } from '@/i18n/navigation';

import { BrandLogo } from './BrandLogo';
import { LanguageSwitcher } from './LanguageSwitcher';

/** Store header: logo home link, main navigation, the cart link and language links. */
export function SiteHeader({ cart }: { cart: ReactNode }) {
  const t = useTranslations('store.header');

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-header max-w-page items-center justify-between gap-3 px-4">
        <Link href="/" aria-label={t('home')} className="flex shrink-0 items-center">
          <BrandLogo className="h-7 sm:h-8" />
        </Link>
        <div className="flex items-center gap-1 sm:gap-4">
          <nav aria-label={t('navLabel')}>
            <ul className="flex items-center gap-4 text-sm font-medium">
              <li>
                <Link
                  href="/products"
                  className="text-muted-foreground transition-colors duration-fast hover:text-foreground"
                >
                  {t('products')}
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="text-muted-foreground transition-colors duration-fast hover:text-foreground"
                >
                  {t('account')}
                </Link>
              </li>
            </ul>
          </nav>
          {cart}
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
