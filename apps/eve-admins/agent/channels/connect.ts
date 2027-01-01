import { POST, defineChannel } from 'eve/channels';

import { clerkAuth, cors, disconnectTelegram, findOwner } from '@/agent/lib/clerk';
import { createLink, registerWebhook } from '@/agent/lib/telegram';

export default defineChannel({
  cors,
  routes: [
    POST('/eve/v1/connect/telegram', async (request) => {
      // Verify Identity
      const caller = await clerkAuth(request);
      if (!caller) return Response.json({ error: 'Unauthorized' }, { status: 401 });

      // Return Link
      await registerWebhook(new URL(request.url));
      return Response.json({ url: await createLink(await findOwner(caller.principalId)) });
    }),
    POST('/eve/v1/disconnect/telegram', async (request) => {
      // Verify Identity
      const caller = await clerkAuth(request);
      if (!caller) return Response.json({ error: 'Unauthorized' }, { status: 401 });

      // Forget Telegram
      await disconnectTelegram(caller.principalId);
      return new Response(null, { status: 204 });
    })
  ]
});
