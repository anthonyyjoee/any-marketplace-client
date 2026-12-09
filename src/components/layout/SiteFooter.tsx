import { useLocale, useTranslations } from 'next-intl';

import { brand } from '@/config/brand';
import { LEGAL_PAGES } from '@/config/legal';
import { Link } from '@/i18n/navigation';
import { formatPhone } from '@/lib/format';
import { whatsappUrl } from '@/lib/whatsapp';

import { BrandLogo } from './BrandLogo';

const SOCIAL_NETWORKS = ['instagram', 'tiktok', 'facebook', 'youtube'] as const;

/** Store footer: tagline, contact details, legal pages and the social profiles set in brand.ts. */
export function SiteFooter() {
  const t = useTranslations('store.footer');
  const tLegal = useTranslations('legal');
  const locale = useLocale();
  const socials = SOCIAL_NETWORKS.flatMap((network) => {
    const url = brand.social[network];
    return url ? [{ network, url }] : [];
  });

  return (
    <footer className="border-t border-border bg-muted text-sm text-muted-foreground">
      <div className="mx-auto grid max-w-page gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-3">
          <BrandLogo className="h-8 self-start" />
          <p>{brand.tagline[locale]}</p>
        </div>
        <section aria-labelledby="footer-contact" className="flex flex-col gap-2">
          <h2 id="footer-contact" className="font-heading text-base text-foreground">
            {t('contact')}
          </h2>
          <a href={`mailto:${brand.contact.email}`} className="hover:text-foreground">
            {brand.contact.email}
          </a>
          <a
            href={whatsappUrl(brand.contact.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground"
          >
            {t('whatsapp', { phone: formatPhone(brand.contact.whatsapp) })}
          </a>
          <address className="not-italic">{brand.contact.address}</address>
        </section>
        <nav aria-label={tLegal('linksLabel')} className="flex flex-col gap-2">
          <h2 className="font-heading text-base text-foreground">{t('legal')}</h2>
          <ul className="flex flex-col gap-2">
            {LEGAL_PAGES.map((page) => (
              <li key={page.key}>
                <Link href={page.href} className="hover:text-foreground">
                  {tLegal(`${page.key}.title`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {socials.length > 0 && (
          <section aria-labelledby="footer-social" className="flex flex-col gap-2">
            <h2 id="footer-social" className="font-heading text-base text-foreground">
              {t('follow')}
            </h2>
            <ul className="flex flex-col gap-2">
              {socials.map(({ network, url }) => (
                <li key={network}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground"
                  >
                    {t(`social.${network}`)}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-page px-4 py-4">
          {t('copyright', { year: new Date().getFullYear(), name: brand.name })}
        </p>
      </div>
    </footer>
  );
}
