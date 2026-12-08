import { describe, expect, it } from 'vitest';

import { formatDate, formatFileSize, formatPhone, formatRupiah } from './format';

// Intl puts a non-breaking space between "Rp" and the amount, so prices never wrap.
const NBSP = ' ';

describe('formatRupiah', () => {
  it.each([
    [150000, `Rp${NBSP}150.000`],
    [0, `Rp${NBSP}0`],
    [1250000000, `Rp${NBSP}1.250.000.000`],
    [-2500, `-Rp${NBSP}2.500`],
  ])('formats %d as %s', (amount, expected) => {
    expect(formatRupiah(amount)).toBe(expected);
  });
});

describe('formatDate', () => {
  // 03:15 UTC is 10:15 in Jakarta (UTC+7).
  const iso = '2026-12-04T03:15:00.000Z';

  it('shows Jakarta time in Indonesian', () => {
    expect(formatDate(iso, 'id')).toBe('4 Des 2026, 10.15 WIB');
  });

  it('shows Jakarta time in English with the WIB label', () => {
    expect(formatDate(iso, 'en')).toBe('4 Dec 2026, 10:15 WIB');
  });

  it('moves to the next day when Jakarta has passed midnight', () => {
    expect(formatDate('2026-12-31T18:30:00.000Z', 'id', { time: false })).toBe('1 Jan 2027');
  });

  it('accepts a Date', () => {
    expect(formatDate(new Date(iso), 'en', { time: false })).toBe('4 Dec 2026');
  });
});

describe('formatPhone', () => {
  it.each([
    ['+6281234567890', '0812-3456-7890'],
    ['+628123456789', '0812-3456-789'],
    ['+62812345678901', '0812-3456-78901'],
    ['+622112345678', '02112345678'],
    ['+6591234567', '+6591234567'],
  ])('formats %s as %s', (e164, expected) => {
    expect(formatPhone(e164)).toBe(expected);
  });
});

describe('formatFileSize', () => {
  it('shows small files in kilobytes, at least 1', () => {
    expect(formatFileSize(870_400, 'en')).toBe('850 kB');
    expect(formatFileSize(10, 'id')).toBe('1 kB');
  });

  it('shows large files in megabytes with one decimal', () => {
    expect(formatFileSize(13_002_342, 'id')).toBe('12,4 MB');
    expect(formatFileSize(13_002_342, 'en')).toBe('12.4 MB');
  });
});
