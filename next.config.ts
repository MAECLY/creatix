import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';
import { SECURITY_HEADERS } from './src/config/security-headers';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  serverExternalPackages: ['exceljs'],
  webpack: (config, { isServer: _isServer }) => {
    // Ignore optional AWS SDK dependency from unzipper (used by exceljs)
    config.resolve.alias = {
      ...config.resolve.alias,
      '@aws-sdk/client-s3': false,
    };
    return config;
  },
  async headers() {
    return [
      { source: '/:path*', headers: [...SECURITY_HEADERS] },
      // The unsubscribe page carries a secret token in its URL: never send it as a referrer.
      // Config headers override route headers, and the last matching rule wins.
      { source: '/api/reports/unsubscribe', headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }] },
    ];
  },
  async redirects() {
    // Removed in the free relaunch: pricing became the open-source page and
    // the paid-only historical comparison is gone.
    return [
      { source: '/:locale(es|en)/support', destination: '/:locale/open-source', permanent: true },
      { source: '/:locale(es|en)/partners', destination: '/:locale/open-source', permanent: true },
      { source: '/:locale(es|en)/historical/:path*', destination: '/:locale/compare', permanent: true },
      { source: '/:locale(es|en)/profile/premium', destination: '/:locale/profile/settings', permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'yt3.ggpht.com',
      },
      {
        protocol: 'https',
        hostname: 'yt3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
      },
    ],
  },
};

export default withNextIntl(nextConfig);
