/*
 * Everything that identifies the store: name, words and logos. The contact details and social links
 * the store shows are the ones the admin saves (Settings → Store); the ones here only fill in
 * while the API can't be reached.
 * Components read these values and never hard-code them. To rebrand, edit this file and replace
 * the files in public/brand/ (same names). See docs/how-to/rebrand.md.
 */

type Localized = { id: string; en: string };

export type Brand = {
  name: string;
  tagline: Localized;
  description: Localized;
  /** Browser UI colour (address bar on mobile); match the theme's --primary. */
  themeColor: string;
  assets: {
    logo: string;
    logoDark: string;
    favicon: string;
    icon: string;
    ogImage: string;
  };
  contact: {
    email: string;
    /** E.164, used for wa.me links. */
    whatsapp: string;
    address: string;
  };
  /** Full profile URLs; null hides the link. */
  social: {
    instagram: string | null;
    tiktok: string | null;
    facebook: string | null;
    youtube: string | null;
  };
  seo: {
    /** `%s` is replaced with the page title. */
    titleTemplate: string;
  };
};

export const brand = {
  name: 'Any Marketplace',
  tagline: {
    id: 'Produk pilihan, dikirim ke seluruh Indonesia',
    en: 'Curated products, shipped across Indonesia',
  },
  description: {
    id: 'Belanja produk pilihan secara online dengan pembayaran QRIS, transfer bank dan e-wallet.',
    en: 'Shop curated products online and pay with QRIS, bank transfer or e-wallets.',
  },
  themeColor: '#006768',
  assets: {
    logo: '/brand/logo.svg',
    logoDark: '/brand/logo-dark.svg',
    favicon: '/brand/favicon.ico',
    icon: '/brand/icon.png',
    ogImage: '/brand/og-image.png',
  },
  contact: {
    email: 'halo@example.com',
    whatsapp: '+6280000000000',
    address: 'Jakarta, Indonesia',
  },
  social: {
    instagram: null,
    tiktok: null,
    facebook: null,
    youtube: null,
  },
  seo: {
    titleTemplate: '%s | Any Marketplace',
  },
} satisfies Brand;
