import { ConvexHttpClient } from 'convex/browser';
import { localDev, vercelOidc } from 'eve/channels/auth';
import { type EveSessionAccess, eveChannel } from 'eve/channels/eve';

import { api } from '@workspace/backend/_generated/api';

import { clerkAuth, convexToken, cors } from '@/agent/lib/clerk';
import { env } from '@/env';

// Shared Threads Are Open to the Whole Organization
const sharedAccess: EveSessionAccess = async (_, { sessionId, request }) => {
  const token = await convexToken(request);
  if (!token) return false;

  const convex = new ConvexHttpClient(env.CONVEX_URL);
  convex.setAuth(token);

  const thread = await convex.query(api.threads.get, { sessionId });
  return !!thread;
};

export default eveChannel({
  auth: [
    // Auth Provider
    clerkAuth,
    // TUI and Vercel
    vercelOidc(),
    // Dev Localhost
    localDev()
  ],
  sessionAccess: sharedAccess,
  cors
});
