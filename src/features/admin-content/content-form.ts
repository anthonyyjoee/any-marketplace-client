import { z } from 'zod';

import { optionalText, requiredText } from '@/features/admin-shell';

import {
  LIMITS,
  MAX_FAQ_ITEMS,
  MAX_FEATURED_PRODUCTS,
  MAX_TESTIMONIALS,
  MAX_VALUE_POINTS,
} from './admin-content.constants';
import type { AdminContent, LandingContent } from './content.api';

/*
 * The landing page as the admin edits it: every text in both languages side by side, and what
 * the languages share (link, image, author, featured products) once. Mirrors the API's rules;
 * messages are keys under `admin.form.validation`.
 */

const LOCALES = ['id', 'en'] as const;
type Locale = (typeof LOCALES)[number];

const both = <T extends z.ZodType>(field: T) => z.object({ id: field, en: field });
const required = (max: number) => both(requiredText(max));
const optional = (max: number) => both(optionalText(max));

// A backslash counts as a slash in browsers, so `/\evil.example` would leave the site.
const SITE_PATH = /^\/(?![/\\])[^\s\\]*$/;
const HTTPS_URL = /^https:\/\/[^\s/]+\.[^\s]*$/;

const link = z
  .string()
  .trim()
  .max(LIMITS.link, 'tooLong')
  .refine((href) => href === '' || SITE_PATH.test(href) || HTTPS_URL.test(href), 'linkFormat');

export const contentFormSchema = z.object({
  hero: z
    .object({
      title: required(LIMITS.heroTitle),
      subtitle: optional(LIMITS.heroSubtitle),
      ctaLabel: optional(LIMITS.ctaLabel),
      ctaHref: link,
      /** The uploaded image's base URL; empty for none. */
      imageUrl: z.string(),
      imageAlt: optional(LIMITS.imageAlt),
    })
    .superRefine((hero, context) => {
      // A button needs a label in both languages and somewhere to go.
      const labels = LOCALES.filter((locale) => hero.ctaLabel[locale] !== '');
      if (labels.length === 0 && hero.ctaHref === '') return;
      if (hero.ctaHref === '') {
        context.addIssue({ code: 'custom', path: ['ctaHref'], message: 'required' });
      }
      for (const locale of LOCALES) {
        if (hero.ctaLabel[locale] === '') {
          context.addIssue({ code: 'custom', path: ['ctaLabel', locale], message: 'required' });
        }
      }
    }),
  values: z
    .array(z.object({ title: required(LIMITS.valueTitle), text: required(LIMITS.valueText) }))
    .max(MAX_VALUE_POINTS, 'tooMany'),
  testimonials: z
    .array(
      z.object({
        quote: required(LIMITS.quote),
        author: requiredText(LIMITS.author),
        role: optional(LIMITS.role),
      }),
    )
    .max(MAX_TESTIMONIALS, 'tooMany'),
  faq: z
    .array(z.object({ question: required(LIMITS.question), answer: required(LIMITS.answer) }))
    .max(MAX_FAQ_ITEMS, 'tooMany'),
  featuredProductIds: z.array(z.string()).max(MAX_FEATURED_PRODUCTS, 'tooMany'),
});

export type ContentFormValues = z.input<typeof contentFormSchema>;
type ContentFormOutput = z.output<typeof contentFormSchema>;

/** The fields an API error can point at, as `body.<language>.<path>` turned around. */
export const CONTENT_FORM_FIELDS = ['hero.title.id', 'hero.title.en', 'hero.ctaHref'] as const;

const EMPTY_LANGUAGE: LandingContent = {
  hero: { title: '', subtitle: '', cta: null, image: null },
  values: [],
  featuredProductIds: [],
  testimonials: [],
  faq: [],
};

/** One list in both languages, matched by position; a missing translation is empty. */
function zip<Item, Field>(
  id: readonly Item[],
  en: readonly Item[],
  toField: (id: Item | undefined, en: Item | undefined) => Field,
): Field[] {
  return Array.from({ length: Math.max(id.length, en.length) }, (_, index) =>
    toField(id[index], en[index]),
  );
}

export function toContentFormValues(content: AdminContent): ContentFormValues {
  const id = content.id ?? content.en ?? EMPTY_LANGUAGE;
  const en = content.en ?? content.id ?? EMPTY_LANGUAGE;
  const pair = <T>(pick: (language: LandingContent) => T) => ({ id: pick(id), en: pick(en) });
  return {
    hero: {
      title: pair((language) => language.hero.title),
      subtitle: pair((language) => language.hero.subtitle),
      ctaLabel: pair((language) => language.hero.cta?.label ?? ''),
      ctaHref: id.hero.cta?.href ?? en.hero.cta?.href ?? '',
      imageUrl: id.hero.image?.url ?? en.hero.image?.url ?? '',
      imageAlt: pair((language) => language.hero.image?.alt ?? ''),
    },
    values: zip(id.values, en.values, (a, b) => ({
      title: { id: a?.title ?? '', en: b?.title ?? '' },
      text: { id: a?.text ?? '', en: b?.text ?? '' },
    })),
    testimonials: zip(id.testimonials, en.testimonials, (a, b) => ({
      quote: { id: a?.quote ?? '', en: b?.quote ?? '' },
      author: a?.author ?? b?.author ?? '',
      role: { id: a?.role ?? '', en: b?.role ?? '' },
    })),
    faq: zip(id.faq, en.faq, (a, b) => ({
      question: { id: a?.question ?? '', en: b?.question ?? '' },
      answer: { id: a?.answer ?? '', en: b?.answer ?? '' },
    })),
    featuredProductIds: [...id.featuredProductIds],
  };
}

function toLanguage(values: ContentFormOutput, locale: Locale): LandingContent {
  const { hero } = values;
  return {
    hero: {
      title: hero.title[locale],
      subtitle: hero.subtitle[locale],
      cta: hero.ctaHref ? { label: hero.ctaLabel[locale], href: hero.ctaHref } : null,
      image: hero.imageUrl ? { url: hero.imageUrl, alt: hero.imageAlt[locale] } : null,
    },
    values: values.values.map((point) => ({
      title: point.title[locale],
      text: point.text[locale],
    })),
    featuredProductIds: values.featuredProductIds,
    testimonials: values.testimonials.map((item) => ({
      quote: item.quote[locale],
      author: item.author,
      role: item.role[locale],
    })),
    faq: values.faq.map((item) => ({
      question: item.question[locale],
      answer: item.answer[locale],
    })),
  };
}

/** Both languages, as `PUT /admin/content/landing` takes them. */
export function toContentBody(values: ContentFormOutput): {
  id: LandingContent;
  en: LandingContent;
} {
  return { id: toLanguage(values, 'id'), en: toLanguage(values, 'en') };
}
