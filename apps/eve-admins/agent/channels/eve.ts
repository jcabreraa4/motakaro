import { attachmentError } from 'eve/channels';
import { HttpError, localDev, vercelOidc } from 'eve/channels/auth';
import { defaultEveAuth, eveChannel } from 'eve/channels/eve';
import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { withAttachments } from '@workspace/records/utils/attachments';
import { copyHistory, threadFile } from '@workspace/records/utils/copy-history';
import { readTimeZone } from '@workspace/records/utils/dates';
import { describeTurn } from '@workspace/records/utils/describe-turn';

import { clerkAuth, cors, requestToken } from '@/agent/lib/clerk';
import { createConvex } from '@/agent/lib/convex';
import { getPermission } from '@/agent/lib/permission';

// Own or Shared
async function canOpenThread(request: Request, sessionId: string) {
  const token = await requestToken(request);
  if (!token) return false;

  const thread = await createConvex(token).query(api.threads.get, { sessionId });
  return !!thread;
}

const messageContext = z.object({
  page: z.string().max(200).optional(), // Open in the App
  branch: z.object({ sessionId: z.string(), messageId: z.string() }).optional() // First Message of a Branch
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
  async onMessage(ctx, message) {
    const caller = defaultEveAuth(ctx);
    const { page, branch } = messageContext.safeParse(ctx.eve.clientContext).data ?? {};
    const token = await requestToken(ctx.eve.request);
    const convex = token ? createConvex(token) : null;
    const permission = convex ? await getPermission(convex) : 'ask';
    const clientContext = describeTurn(readTimeZone(caller?.attributes.timeZone), permission, page);
    const auth = convex ? await withAttachments(caller, convex, message) : caller;
    if (!branch) return { auth, clientContext };

    // Continue a Copy
    if (!(await canOpenThread(ctx.eve.request, branch.sessionId))) throw new HttpError(404);
    return { auth, clientContext, history: await copyHistory(branch.sessionId, branch.messageId) };
  },
  async fetchFile(url) {
    if (url !== threadFile) return null;
    throw attachmentError('You saw it in the original thread, but it was not copied to this branch. Ask for it again only if you need it.');
  },
  cors
});
