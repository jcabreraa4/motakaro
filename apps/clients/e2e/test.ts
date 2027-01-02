import { createTest } from '@workspace/testing/e2e/test';

import { env } from '@/env';

export const test = createTest({
  app: 'clients',
  secretKey: env.CLERK_SECRET_KEY,
  publishableKey: env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  convexUrl: env.NEXT_PUBLIC_CONVEX_URL,
  origin: 'http://localhost:3001'
});
