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

  // One Client per Request
  const convex = new ConvexHttpClient(env.NEXT_PUBLIC_CONVEX_URL);
  convex.setAuth(token);

  // Return Convex
  return { convex, token };
}
