import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { JsonLd } from './JsonLd';

function scriptText(container: HTMLElement): string {
  return container.querySelector('script[type="application/ld+json"]')?.innerHTML ?? '';
}

describe('JsonLd', () => {
  it('adds the schema.org context', () => {
    const { container } = render(<JsonLd data={{ '@type': 'Thing', name: 'Kopi' }} />);
    expect(JSON.parse(scriptText(container))).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Thing',
      name: 'Kopi',
    });
  });

  it('puts several objects in a graph', () => {
    const { container } = render(
      <JsonLd data={[{ '@type': 'Organization' }, { '@type': 'WebSite' }]} />,
    );
    expect(JSON.parse(scriptText(container))).toEqual({
      '@context': 'https://schema.org',
      '@graph': [{ '@type': 'Organization' }, { '@type': 'WebSite' }],
    });
  });

  it('escapes text that could close the script', () => {
    const { container } = render(<JsonLd data={{ '@type': 'Thing', name: '</script><b>' }} />);
    expect(scriptText(container)).not.toContain('</script>');
    expect(JSON.parse(scriptText(container))).toMatchObject({ name: '</script><b>' });
  });
});
