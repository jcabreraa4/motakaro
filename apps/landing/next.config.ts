import type { NextConfig } from 'next';

import { withSentryConfig } from '@sentry/nextjs/config';

import './env';

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  typedRoutes: true,
  transpilePackages: ['@workspace/agents', '@workspace/branding', '@workspace/layout', '@workspace/sentry', '@workspace/tiptap', '@workspace/ui'],
  allowedDevOrigins: ['*.cabrerajorge.com'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.motakaro.com'
      },
      {
        protocol: 'https',
        hostname: '*.convex.cloud'
      },
      {
        protocol: 'https',
        hostname: '*.r2.cloudflarestorage.com'
      }
    ]
  }
};

export default withSentryConfig(nextConfig, {
  org: 'motakaro',
  project: 'motakaro-landing',
  silent: !process.env.CI,
  widenClientFileUpload: true,
  tunnelRoute: '/monitoring', // Ad Blockers Stop Requests to Sentry
  webpack: {
    treeshake: {
      removeDebugLogging: true
    }
  }
});
