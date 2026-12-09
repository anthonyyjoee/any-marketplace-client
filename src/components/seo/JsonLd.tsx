import type { StructuredData } from '@/lib/structured-data';

/**
 * Renders schema.org data as a JSON-LD script. `<` is escaped so text from the API (a product
 * name containing "</script>") can't end the script early.
 */
export function JsonLd({ data }: { data: StructuredData | StructuredData[] }) {
  const items = Array.isArray(data) ? data : [data];
  const json = JSON.stringify(
    items.length === 1
      ? { '@context': 'https://schema.org', ...items[0] }
      : { '@context': 'https://schema.org', '@graph': items },
  ).replace(/</g, '\\u003c');

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
