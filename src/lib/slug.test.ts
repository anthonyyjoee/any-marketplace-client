import { describe, expect, it } from 'vitest';

import { SLUG_MAX_LENGTH, SLUG_PATTERN, slugify } from './slug';

describe('slugify', () => {
  it('joins lowercase words with hyphens', () => {
    expect(slugify('  Kopi Arabika  Gayo ')).toBe('kopi-arabika-gayo');
  });

  it('drops accents and other characters', () => {
    expect(slugify('Café & Teh (250 g)!')).toBe('cafe-teh-250-g');
  });

  it('gives an empty slug when nothing usable is left', () => {
    expect(slugify('—!')).toBe('');
  });

  it('stays within the length limit without a trailing hyphen', () => {
    const slug = slugify(`${'a'.repeat(SLUG_MAX_LENGTH - 1)} b`);

    expect(slug).toBe('a'.repeat(SLUG_MAX_LENGTH - 1));
    expect(slug).toMatch(SLUG_PATTERN);
  });
});
