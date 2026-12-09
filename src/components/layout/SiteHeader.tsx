import { ShoppingCart } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';

import { BrandLogo } from './BrandLogo';
import { LanguageSwitcher } from './LanguageSwitcher';

/** Store header: logo home link, main navigation, cart and language links. */
export function SiteHeader() {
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
            </ul>
          </nav>
          <Link
            href="/cart"
            aria-label={t('cart')}
            className="inline-flex size-control items-center justify-center rounded-md text-foreground transition-colors duration-fast hover:bg-secondary"
          >
            <ShoppingCart aria-hidden className="size-5" />
          </Link>
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
