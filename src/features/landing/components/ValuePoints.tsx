import { useTranslations } from 'next-intl';

import type { LandingContent } from '../landing.api';

/** Short reasons to buy here, in a grid. */
export function ValuePoints({ values }: { values: LandingContent['values'] }) {
  const t = useTranslations('landing');
  if (values.length === 0) return null;

  return (
    <section aria-labelledby="landing-values" className="mx-auto w-full max-w-page px-4">
      <h2 id="landing-values" className="sr-only">
        {t('valuesTitle')}
      </h2>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {values.map((value, index) => (
          <li key={index} className="flex flex-col gap-2 rounded-lg border border-border p-6">
            <h3 className="text-lg">{value.title}</h3>
            <p className="text-muted-foreground">{value.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
