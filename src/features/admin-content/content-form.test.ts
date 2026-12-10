import { describe, expect, it } from 'vitest';

import { contentFormSchema, toContentBody, toContentFormValues } from './content-form';
import { LANDING_EN as en, LANDING_ID as id } from './content.fixtures';

describe('content form', () => {
  it('pairs both languages field by field, and gives them back as the API had them', () => {
    const values = toContentFormValues({ id, en });

    expect(values.hero.title).toEqual({ id: 'Kopi segar', en: 'Fresh coffee' });
    expect(values.testimonials[0]?.author).toBe('Siti');
    expect(toContentBody(contentFormSchema.parse(values))).toEqual({ id, en });
  });

  it('starts empty before anything is saved, and fills a missing language from the other', () => {
    expect(toContentFormValues({ id: null, en: null }).hero.title).toEqual({ id: '', en: '' });
    expect(toContentFormValues({ id, en: null }).hero.title).toEqual({
      id: 'Kopi segar',
      en: 'Kopi segar',
    });
  });

  it('leaves out the button and image when they are empty', () => {
    const values = toContentFormValues({ id, en });
    const body = toContentBody(
      contentFormSchema.parse({
        ...values,
        hero: { ...values.hero, ctaLabel: { id: '', en: '' }, ctaHref: '', imageUrl: '' },
      }),
    );
    expect(body.id.hero).toMatchObject({ cta: null, image: null });
  });

  it('needs a button label in both languages and a link that stays safe', () => {
    const values = toContentFormValues({ id, en });
    const issues = (hero: Partial<typeof values.hero>) =>
      contentFormSchema
        .safeParse({ ...values, hero: { ...values.hero, ...hero } })
        .error?.issues.map(({ path, message }) => `${path.join('.')}:${message}`);

    expect(issues({ ctaLabel: { id: 'Belanja', en: '' } })).toEqual(['hero.ctaLabel.en:required']);
    expect(issues({ ctaHref: '' })).toEqual(['hero.ctaHref:required']);
    expect(issues({ ctaHref: '/\\evil.example' })).toEqual(['hero.ctaHref:linkFormat']);
    expect(issues({ ctaHref: 'http://example.com' })).toEqual(['hero.ctaHref:linkFormat']);
    expect(issues({ ctaHref: 'https://wa.me/628123' })).toBeUndefined();
  });
});
