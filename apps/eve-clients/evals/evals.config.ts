import { createEvalConfig } from '@workspace/testing/evals/config';

import { env } from '@/env';

export default createEvalConfig({
  app: 'clients',
  secretKey: env.CLERK_SECRET_KEY,
  publishableKey: env.CLERK_PUBLISHABLE_KEY,
  convexUrl: env.CONVEX_URL,
  origin: env.CORS_ORIGINS.split(',')[0]!
});
