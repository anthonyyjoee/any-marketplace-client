import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { JsonLd } from '@/components/seo/JsonLd';

import type { LandingContent } from '../landing.api';

/**
 * Questions and answers as native disclosure widgets (no JavaScript needed), also given to search
 * engines as FAQPage structured data.
 */
export function Faq({ items }: { items: LandingContent['faq'] }) {
  const t = useTranslations('landing');
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="landing-faq" className="mx-auto max-w-3xl px-4 py-section">
      <h2 id="landing-faq" className="mb-8 text-3xl">
        {t('faqTitle')}
      </h2>
      <div className="divide-y divide-border border-y border-border">
        {items.map((item, index) => (
          <details key={index} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {item.question}
              <ChevronDown
                aria-hidden
                className="size-5 shrink-0 transition-transform duration-fast group-open:rotate-180"
              />
            </summary>
            <p className="mt-3 whitespace-pre-line text-muted-foreground">{item.answer}</p>
          </details>
        ))}
      </div>
      <JsonLd
        data={{
          '@type': 'FAQPage',
          mainEntity: items.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        }}
      />
    </section>
  );
}
