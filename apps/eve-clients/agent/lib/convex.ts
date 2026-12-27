import { ConvexHttpClient } from 'convex/browser';
import type { ToolContext } from 'eve/tools';

import { sessionToken } from '@/agent/lib/clerk';
import { env } from '@/env';

export function createConvex(token: string) {
  const convex = new ConvexHttpClient(env.CONVEX_URL);
  convex.setAuth(token);
  return convex;
}

// Tools Act as the Person Who Wrote the Message
export async function runConvex({ session }: Pick<ToolContext, 'session'>) {
  const { sessionId, orgId } = session.auth.current?.attributes ?? {};
  if (typeof sessionId !== 'string' || typeof orgId !== 'string') throw new Error('Unauthorized');
  return createConvex(await sessionToken(sessionId, orgId));
}
