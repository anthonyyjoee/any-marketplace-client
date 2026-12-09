import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

import { LegalPage, legalLocale, legalMetadata } from '@/features/legal';
import type { LegalRouteProps } from '@/features/legal';

export async function generateMetadata({ params }: LegalRouteProps): Promise<Metadata> {
  return legalMetadata('terms', await legalLocale(params));
}

export default async function TermsPage({ params }: LegalRouteProps) {
  const locale = await legalLocale(params);
  setRequestLocale(locale);
  return <LegalPage page="terms" locale={locale} />;
}
