import type { NextConfig } from 'next';

import './env';

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  typedRoutes: true,
  transpilePackages: ['@workspace/agents', '@workspace/branding', '@workspace/layout', '@workspace/ui'],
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

export default nextConfig;
