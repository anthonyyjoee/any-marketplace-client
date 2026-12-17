import { getTranslations } from 'next-intl/server';

import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { LEGAL_UPDATED } from '@/config/legal';
import type { LegalPageKey } from '@/config/legal';
import { getStoreProfile } from '@/features/store-profile/server';
import type { Locale } from '@/i18n/routing';
import { formatDate } from '@/lib/format';

import { legalHref, legalValues } from '../legal-page';
import type { LegalValues } from '../legal-page';

type LegalPageProps = { page: LegalPageKey; locale: Locale };

/** A legal page: title, last-updated date and its sections, all from the `legal.<page>` messages. */
export async function LegalPage({ page, locale }: LegalPageProps) {
  const [t, profile] = await Promise.all([
    getTranslations({ locale, namespace: 'legal' }),
    getStoreProfile(),
  ]);
  const values = legalValues(profile);
  // Section keys differ per page and are read from the messages, so they can't be typed keys.
  const text = t as unknown as ((key: string, values?: LegalValues) => string) & {
    raw: (key: string) => Record<string, unknown>;
  };
  // Section order is the order of the keys in the messages file.
  const sections = Object.keys(text.raw(`${page}.sections`));
  const title = t(`${page}.title`);

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12">
      <Breadcrumbs items={[{ name: title, href: legalHref(page) }]} />
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">{title}</h1>
        <p className="text-sm text-muted-foreground">
          {t('lastUpdated', { date: formatDate(LEGAL_UPDATED, locale, { time: false }) })}
        </p>
      </header>
      {sections.map((section) => (
        <section key={section} className="flex flex-col gap-2">
          <h2 className="text-xl">{text(`${page}.sections.${section}.heading`)}</h2>
          {text(`${page}.sections.${section}.body`, values)
            .split('\n')
            .map((paragraph, index) => (
              <p key={index} className="leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))}
        </section>
      ))}
    </article>
  );
}
