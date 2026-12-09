import Image from 'next/image';

import { Button } from '@/components/ui/button';
import type { Locale } from '@/i18n/routing';
import { contentHref, isExternalHref } from '@/lib/content-links';

import type { LandingContent } from '../landing.api';

type HeroProps = { hero: LandingContent['hero']; locale: Locale };

/** The first section: the page's only h1, a call to action and an optional image (the LCP). */
export function Hero({ hero, locale }: HeroProps) {
  const href = hero.cta && contentHref(hero.cta.href, locale);

  return (
    <section className="bg-accent text-accent-foreground">
      <div className="mx-auto grid max-w-page items-center gap-8 px-4 py-section md:grid-cols-2">
        <div className="flex flex-col items-start gap-4">
          <h1 className="text-4xl md:text-5xl">{hero.title}</h1>
          {hero.subtitle && <p className="text-lg">{hero.subtitle}</p>}
          {hero.cta && href && (
            <Button asChild size="lg">
              <a href={href} {...(isExternalHref(href) && { rel: 'noopener noreferrer' })}>
                {hero.cta.label}
              </a>
            </Button>
          )}
        </div>
        {hero.image && (
          <div className="relative aspect-4/3 overflow-hidden rounded-xl">
            <Image
              src={hero.image.url}
              alt={hero.image.alt}
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        )}
      </div>
    </section>
  );
}
