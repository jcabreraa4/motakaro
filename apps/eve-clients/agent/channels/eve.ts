import { ConvexHttpClient } from 'convex/browser';
import { attachmentError } from 'eve/channels';
import { HttpError, localDev, vercelOidc } from 'eve/channels/auth';
import { defaultEveAuth, eveChannel } from 'eve/channels/eve';
import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';

import { clerkAuth, convexToken, cors } from '@/agent/lib/clerk';
import { copyHistory, threadFile } from '@/agent/lib/history';
import { env } from '@/env';

// Shared Threads Are Open to the Whole Organization
async function canOpenThread(request: Request, sessionId: string) {
  const token = await convexToken(request);
  if (!token) return false;

  const convex = new ConvexHttpClient(env.CONVEX_URL);
  convex.setAuth(token);

  const thread = await convex.query(api.threads.get, { sessionId });
  return !!thread;
}

// Sent With the First Message of a Branch
const branchContext = z.object({ branch: z.object({ sessionId: z.string(), messageId: z.string() }) });

export default eveChannel({
  auth: [
    // Auth Provider
    clerkAuth,
    // TUI and Vercel
    vercelOidc(),
    // Dev Localhost
    localDev()
  ],
  sessionAccess: (_, { sessionId, request }) => canOpenThread(request, sessionId),
  async onMessage(ctx) {
    const auth = defaultEveAuth(ctx);
    const { data } = branchContext.safeParse(ctx.eve.clientContext);
    if (!data) return { auth };

    // Continue a Copy of the Thread
    const { sessionId, messageId } = data.branch;
    if (!(await canOpenThread(ctx.eve.request, sessionId))) throw new HttpError(404);
    return { auth, history: await copyHistory(sessionId, messageId), clientContext: [] };
  },
  async fetchFile(url) {
    if (url !== threadFile) return null;
    throw attachmentError('You saw it in the original thread, but it was not copied to this branch. Ask for it again only if you need it.');
  },
  cors
});
