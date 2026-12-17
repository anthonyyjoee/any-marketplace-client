import { useLocale, useTranslations } from 'next-intl';

import { brand } from '@/config/brand';
import { LEGAL_PAGES } from '@/config/legal';
import { socialLinks } from '@/features/store-profile';
import type { StoreProfile } from '@/features/store-profile';
import { Link } from '@/i18n/navigation';
import { formatPhone } from '@/lib/format';
import { whatsappUrl } from '@/lib/whatsapp';

import { BrandLogo } from './BrandLogo';

/**
 * Store footer: tagline, the contact details and social profiles the admin saved, and the legal
 * pages.
 */
export function SiteFooter({ profile }: { profile: StoreProfile }) {
  const t = useTranslations('store.footer');
  const tLegal = useTranslations('legal');
  const locale = useLocale();
  const socials = socialLinks(profile);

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
          <a href={`mailto:${profile.email}`} className="hover:text-foreground">
            {profile.email}
          </a>
          {profile.whatsapp && (
            <a
              href={whatsappUrl(profile.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              {t('whatsapp', { phone: formatPhone(profile.whatsapp) })}
            </a>
          )}
          <address className="not-italic">{profile.address}</address>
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
          {t('copyright', { year: new Date().getFullYear(), name: profile.name })}
        </p>
      </div>
    </footer>
  );
}
