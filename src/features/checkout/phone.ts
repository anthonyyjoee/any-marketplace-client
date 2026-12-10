/** What the API takes: +62, then 8 to 13 digits without the leading 0. */
const INDONESIAN_E164 = /^\+62[1-9]\d{7,12}$/;

/** Spaces, dashes, dots and brackets people type between the digits. */
const SEPARATORS = /[\s\-.()]/g;

/**
 * An Indonesian number as people type it (`0812-3456-7890`, `62812…`, `+62 812…`, `812…`) in the
 * E.164 form the API takes (`+6281234567890`); null when it isn't one.
 */
export function toIndonesianE164(input: string): string | null {
  const digits = input.trim().replace(SEPARATORS, '');
  let e164: string;
  if (digits.startsWith('+')) e164 = digits;
  else if (digits.startsWith('62')) e164 = `+${digits}`;
  else if (digits.startsWith('0')) e164 = `+62${digits.slice(1)}`;
  else e164 = `+62${digits}`;
  return INDONESIAN_E164.test(e164) ? e164 : null;
}
