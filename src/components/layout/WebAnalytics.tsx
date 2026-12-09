import Script from 'next/script';

/**
 * Cloudflare Web Analytics beacon: page views and Core Web Vitals without cookies, so no cookie
 * banner is needed. Renders nothing unless a site token is given.
 */
export function WebAnalytics({ token }: { token: string | undefined }) {
  if (!token) return null;
  return (
    <Script
      src="https://static.cloudflareinsights.com/beacon.min.js"
      strategy="afterInteractive"
      data-cf-beacon={JSON.stringify({ token })}
    />
  );
}
