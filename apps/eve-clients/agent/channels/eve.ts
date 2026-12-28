import { attachmentError } from 'eve/channels';
import { HttpError, localDev, vercelOidc } from 'eve/channels/auth';
import { defaultEveAuth, eveChannel } from 'eve/channels/eve';
import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { copyHistory, threadFile } from '@workspace/records/utils/copy-history';
import { readTimeZone } from '@workspace/records/utils/dates';
import { describeTurn } from '@workspace/records/utils/describe-turn';

import { clerkAuth, cors, requestToken } from '@/agent/lib/clerk';
import { createConvex } from '@/agent/lib/convex';
import { getPermission } from '@/agent/lib/permission';

// Shared Threads Are Open to the Whole Organization
async function canOpenThread(request: Request, sessionId: string) {
  const token = await requestToken(request);
  if (!token) return false;

  const thread = await createConvex(token).query(api.threads.get, { sessionId });
  return !!thread;
}

const messageContext = z.object({
  page: z.string().max(200).optional(), // Open in the App
  branch: z.object({ sessionId: z.string(), messageId: z.string() }).optional() // Only in the First Message of a Branch
});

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
    const { page, branch } = messageContext.safeParse(ctx.eve.clientContext).data ?? {};
    const token = await requestToken(ctx.eve.request);
    const permission = token ? await getPermission(createConvex(token)) : 'ask';
    const clientContext = describeTurn(readTimeZone(auth?.attributes.timeZone), permission, page);
    if (!branch) return { auth, clientContext };

    // Continue a Copy of the Thread
    if (!(await canOpenThread(ctx.eve.request, branch.sessionId))) throw new HttpError(404);
    return { auth, clientContext, history: await copyHistory(branch.sessionId, branch.messageId) };
  },
  async fetchFile(url) {
    if (url !== threadFile) return null;
    throw attachmentError('You saw it in the original thread, but it was not copied to this branch. Ask for it again only if you need it.');
  },
  cors
});
