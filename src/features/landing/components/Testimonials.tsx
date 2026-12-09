import { useTranslations } from 'next-intl';

import type { LandingContent } from '../landing.api';

/** What customers say, as quotes with their names. */
export function Testimonials({ items }: { items: LandingContent['testimonials'] }) {
  const t = useTranslations('landing');
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="landing-testimonials" className="bg-muted">
      <div className="mx-auto max-w-page px-4 py-section">
        <h2 id="landing-testimonials" className="mb-8 text-3xl">
          {t('testimonialsTitle')}
        </h2>
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <li key={index}>
              <figure className="flex h-full flex-col gap-4 rounded-lg bg-card p-6 text-card-foreground shadow-card">
                <blockquote className="flex-1">
                  <p>{item.quote}</p>
                </blockquote>
                <figcaption className="text-sm">
                  <span className="font-semibold">{item.author}</span>
                  {item.role && <span className="text-muted-foreground"> · {item.role}</span>}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
