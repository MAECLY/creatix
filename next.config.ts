import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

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
      {
        protocol: 'https',
        hostname: 'kysgvkhdfhgufiswmfgs.supabase.co',
      },
    ],
  },
};

export default withNextIntl(nextConfig);
