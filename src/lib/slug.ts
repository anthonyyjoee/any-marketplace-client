/** The API's slug rules: lowercase letters and digits, words joined by single hyphens. */
export const SLUG_MAX_LENGTH = 100;
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A slug suggested from a name: "Kopi Arabika Gayo" → "kopi-arabika-gayo", "Café" → "cafe". */
export function slugify(text: string): string {
  return (
    text
      // Splits "é" into "e" plus an accent mark, which the next step drops.
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      // Runs of other characters are single hyphens by now, so one at each end is all there is.
      .replace(/^-|-$/g, '')
      .slice(0, SLUG_MAX_LENGTH)
      .replace(/-$/, '')
  );
}
