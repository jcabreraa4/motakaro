import { auth } from '@clerk/nextjs/server';
import { ConvexHttpClient } from 'convex/browser';

import { env } from '@/env';
import { verifyAuth } from '@/server/verify-auth';

export async function runConvex() {
  // Verify Identity
  await verifyAuth();

  // Authenticate Convex
  const { getToken } = await auth();
  const token = await getToken({ template: 'convex' });
  if (!token) throw new Error('Unauthorized');

  // One client per call, so auth is never shared between requests
  const convex = new ConvexHttpClient(env.NEXT_PUBLIC_CONVEX_URL);
  convex.setAuth(token);

  // Return Convex
  return { convex, token };
}
