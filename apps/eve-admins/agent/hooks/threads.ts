import { defineHook } from 'eve/hooks';

import { api } from '@workspace/backend/_generated/api';
import { isTelegram } from '@workspace/records/utils/medium';

import { runConvex } from '@/agent/lib/convex';

// The App Saves Its Own Ones
export default defineHook({
  events: {
    async 'turn.started'(_, ctx) {
      if (!isTelegram(ctx)) return;
      const convex = await runConvex(ctx);
      await convex.mutation(api.threads.upsert, { sessionId: ctx.session.id, name: 'Telegram' }).catch(() => ctx.end('Removed in the app'));
    }
  }
});
