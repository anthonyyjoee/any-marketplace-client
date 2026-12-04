import { setRequestLocale } from 'next-intl/server';

type HomePageProps = { params: Promise<{ locale: string }> };

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  // The landing page arrives with the store pages; until then the route only proves routing works.
  return <main />;
}
