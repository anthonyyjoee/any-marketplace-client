import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

import { LegalPage, legalLocale, legalMetadata } from '@/features/legal';
import type { LegalRouteProps } from '@/features/legal';

export async function generateMetadata({ params }: LegalRouteProps): Promise<Metadata> {
  return legalMetadata('privacy', await legalLocale(params));
}

export default async function PrivacyPage({ params }: LegalRouteProps) {
  const locale = await legalLocale(params);
  setRequestLocale(locale);
  return <LegalPage page="privacy" locale={locale} />;
}
