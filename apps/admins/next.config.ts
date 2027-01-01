import type { NextConfig } from 'next';

import { withSentryConfig } from '@sentry/nextjs/config';

import './env';

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  typedRoutes: true,
  transpilePackages: ['@workspace/agents', '@workspace/auth', '@workspace/branding', '@workspace/crm', '@workspace/documents', '@workspace/layout', '@workspace/meetings', '@workspace/multimedia', '@workspace/notifications', '@workspace/overview', '@workspace/pdf', '@workspace/publishing', '@workspace/render', '@workspace/sentry', '@workspace/tasks', '@workspace/tiptap', '@workspace/ui', '@workspace/videos'],
  allowedDevOrigins: ['*.cabrerajorge.com'],
  redirects: async () => [{ source: '/:slug/people/:path*', destination: '/:slug/prospects/:path*', permanent: true }], // Older Links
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
  tunnelRoute: '/monitoring', // Avoids Ad Blockers
  webpack: {
    treeshake: {
      removeDebugLogging: true
    }
  }
});
