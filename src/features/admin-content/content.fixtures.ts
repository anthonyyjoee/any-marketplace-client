import type { LandingContent } from './content.api';

/** The landing page in both languages, as the API stores it. */
export const LANDING_ID: LandingContent = {
  hero: {
    title: 'Kopi segar',
    subtitle: 'Dari Gayo',
    cta: { label: 'Belanja', href: '/products' },
    image: { url: 'https://images.example.com/uploads/hero', alt: 'Biji kopi' },
  },
  values: [{ title: 'Segar', text: 'Disangrai mingguan' }],
  featuredProductIds: ['p1', 'p2'],
  testimonials: [{ quote: 'Enak', author: 'Siti', role: 'Pelanggan' }],
  faq: [{ question: 'Kirim ke mana?', answer: 'Seluruh Indonesia' }],
};
export const LANDING_EN: LandingContent = {
  hero: {
    title: 'Fresh coffee',
    subtitle: 'From Gayo',
    cta: { label: 'Shop', href: '/products' },
    image: { url: 'https://images.example.com/uploads/hero', alt: 'Coffee beans' },
  },
  values: [{ title: 'Fresh', text: 'Roasted weekly' }],
  featuredProductIds: ['p1', 'p2'],
  testimonials: [{ quote: 'Tasty', author: 'Siti', role: 'Customer' }],
  faq: [{ question: 'Where do you ship?', answer: 'All of Indonesia' }],
};
