import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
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

export default nextConfig;

// Gives `next dev` access to the Cloudflare bindings and .dev.vars, like the deployed Worker.
void initOpenNextCloudflareForDev();
