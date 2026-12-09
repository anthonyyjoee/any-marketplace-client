import { render } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { WebAnalytics } from './WebAnalytics';

vi.mock('next/script', () => ({
  default: ({ strategy, ...props }: ComponentProps<'script'> & { strategy: string }) => (
    <script data-strategy={strategy} {...props} />
  ),
}));

describe('WebAnalytics', () => {
  it('loads the Cloudflare beacon with the site token', () => {
    const { container } = render(<WebAnalytics token="abc123" />);
    const script = container.querySelector('script');

    expect(script).toHaveAttribute('src', 'https://static.cloudflareinsights.com/beacon.min.js');
    expect(script).toHaveAttribute('data-cf-beacon', '{"token":"abc123"}');
  });

  it('renders nothing without a token', () => {
    const { container } = render(<WebAnalytics token={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });
});
