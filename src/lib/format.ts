import type { Locale } from 'next-intl';

const TIME_ZONE = 'Asia/Jakarta';
/** Western Indonesia Time, the store's time zone; English has no short name for it. */
const TIME_ZONE_LABEL = 'WIB';

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** Whole rupiah from the API → `Rp 150.000` (Indonesian style in both languages). */
export function formatRupiah(amount: number): string {
  return rupiah.format(amount);
}

const INTL_LOCALES: Record<Locale, string> = { id: 'id-ID', en: 'en-GB' };

type FormatDateOptions = {
  /** Include the time, e.g. `4 Des 2026, 10.15 WIB` instead of `4 Des 2026`. Default true. */
  time?: boolean;
};

/** An ISO date from the API, shown in Jakarta time: `4 Des 2026, 10.15 WIB` / `4 Dec 2026, 10:15 WIB`. */
export function formatDate(
  iso: string | Date,
  locale: Locale,
  { time = true }: FormatDateOptions = {},
): string {
  const formatter = new Intl.DateTimeFormat(INTL_LOCALES[locale], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: TIME_ZONE,
    ...(time && {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZoneName: 'short',
    }),
  });
  return formatter
    .formatToParts(new Date(iso))
    .map((part) => (part.type === 'timeZoneName' ? TIME_ZONE_LABEL : part.value))
    .join('');
}

const INDONESIAN_MOBILE = /^\+628(\d{8,11})$/;

/**
 * An E.164 number from the API, as Indonesians write it: `+6281234567890` → `0812-3456-7890`.
 * Other Indonesian numbers lose only the country code; foreign numbers are returned unchanged.
 */
export function formatPhone(e164: string): string {
  const mobile = INDONESIAN_MOBILE.exec(e164)?.[1];
  if (mobile) {
    const national = `08${mobile}`;
    return [national.slice(0, 4), national.slice(4, 8), national.slice(8)].join('-');
  }
  if (e164.startsWith('+62')) return `0${e164.slice(3)}`;
  return e164;
}

const KIBIBYTE = 1024;
const MEBIBYTE = KIBIBYTE * KIBIBYTE;

/** A file's size, as file managers show it: `850 kB`, `12,4 MB` (1 MB = 1024 × 1024 bytes). */
export function formatFileSize(bytes: number, locale: Locale): string {
  const isLarge = bytes >= MEBIBYTE;
  return new Intl.NumberFormat(INTL_LOCALES[locale], {
    style: 'unit',
    unit: isLarge ? 'megabyte' : 'kilobyte',
    maximumFractionDigits: isLarge ? 1 : 0,
  }).format(Math.max(bytes / (isLarge ? MEBIBYTE : KIBIBYTE), isLarge ? 0 : 1));
}
