import { localDev, vercelOidc } from 'eve/channels/auth';
import { type EveSessionAccess, eveChannel } from 'eve/channels/eve';

import { api } from '@workspace/backend/_generated/api';

import { clerkAuth, cors, requestToken } from '@/agent/lib/clerk';
import { createConvex } from '@/agent/lib/convex';

// Shared Threads Are Open to the Whole Team
const sharedAccess: EveSessionAccess = async (_, { sessionId, request }) => {
  const token = await requestToken(request);
  if (!token) return false;

  const thread = await createConvex(token).query(api.threads.get, { sessionId });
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
