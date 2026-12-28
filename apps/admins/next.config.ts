import type { NextConfig } from 'next';

import { withSentryConfig } from '@sentry/nextjs/config';

import './env';

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  typedRoutes: true,
  transpilePackages: ['@workspace/agents', '@workspace/auth', '@workspace/branding', '@workspace/crm', '@workspace/documents', '@workspace/layout', '@workspace/meetings', '@workspace/multimedia', '@workspace/notifications', '@workspace/overview', '@workspace/pdf', '@workspace/publishing', '@workspace/render', '@workspace/sentry', '@workspace/tasks', '@workspace/tiptap', '@workspace/ui'],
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
      },
      {
        protocol: 'https',
        hostname: 'img.clerk.com'
      }
    ]
  }
};

export default withSentryConfig(nextConfig, {
  org: 'motakaro',
  project: 'motakaro-admins',
  silent: !process.env.CI,
  widenClientFileUpload: true,
  tunnelRoute: '/monitoring', // Ad Blockers Stop Requests to Sentry
  webpack: {
    treeshake: {
      removeDebugLogging: true
    }
  }
});
