import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

import { securityHeaders } from './src/config/security-headers';
import { env } from './src/env';

const nextConfig: NextConfig = {
  headers() {
    return Promise.resolve([
      {
        source: '/:path*',
        headers: securityHeaders({
          apiUrl: env.NEXT_PUBLIC_API_URL,
          supabaseUrl: env.NEXT_PUBLIC_SUPABASE_URL,
          sentryDsn: env.NEXT_PUBLIC_SENTRY_DSN,
          development: process.env.NODE_ENV === 'development',
        }),
      },
    ]);
  },
  images: {
    // Images are pre-sized by the API's upload pipeline and served from R2; see src/lib/image-loader.ts.
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    deviceSizes: [320, 640, 960, 1280],
    imageSizes: [160, 240],
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

export default withNextIntl(nextConfig);

// Gives `next dev` access to the Cloudflare bindings and .dev.vars, like the deployed Worker.
void initOpenNextCloudflareForDev();
